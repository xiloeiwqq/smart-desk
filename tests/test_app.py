import base64
import io
import json
import os
import struct
import threading
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.request import Request, urlopen

import app


class FormulaTests(unittest.TestCase):
    def test_normalizes_museum_friendly_notation(self):
        self.assertEqual(
            app.normalize_formula(" y = a × x² + b × x + c "),
            "a*x**2+b*x+c",
        )
        self.assertEqual(app.normalize_formula("f(x) = 1 ÷ x"), "1/x")

    def test_parses_allowed_expression_without_eval(self):
        parsed = app.parse_formula("a/(x-b)+c")
        self.assertEqual(parsed.source, "a/(x-b)+c")
        self.assertEqual(parsed.parameters, ("a", "b", "c"))

    def test_normalizes_numbered_functions_and_implicit_products(self):
        cases = [
            ("f(х) = 4х² − 3х + 1", "4*x**2-3*x+1"),
            ("y = 2cos(3x) + 1", "2*cos(3*x)+1"),
            ("g(x) = 0,5(x+1)(x−1)", "0.5*(x+1)*(x-1)"),
            ("y = 2πx + tg(x)", "2*pi*x+tan(x)"),
        ]
        for formula, expected in cases:
            with self.subTest(formula=formula):
                self.assertEqual(app.parse_formula(formula).source, expected)

    def test_rejects_code_and_unknown_math(self):
        forbidden = [
            "__import__('os')",
            "x.__class__",
            "unknown(x)",
            "sin(x,2)",
            "cos(x=x)",
            "sin(__import__('os'))",
            "1 2x",
            "[x]",
            "{x: 1}",
            "x if a else b",
            "x**5",
            "other+x",
        ]
        for formula in forbidden:
            with self.subTest(formula=formula), self.assertRaises(app.BoardError):
                app.parse_formula(formula)

    def test_rejects_unsupported_left_side(self):
        with self.assertRaises(app.BoardError) as context:
            app.parse_formula("z = x + 1")
        self.assertEqual(context.exception.code, "FORMULA_LEFT_SIDE")


class GraphTests(unittest.TestCase):
    def test_requires_explicit_confirmation(self):
        with self.assertRaises(app.BoardError) as context:
            app.graph({"formula": "x", "confirmed": False})
        self.assertEqual(context.exception.code, "CONFIRMATION_REQUIRED")

    def test_three_templates_and_coefficients(self):
        cases = [
            ("a*x+b", {"a": 2, "b": 3}, 7.0),
            ("a*x**2+b*x+c", {"a": 1, "b": 0, "c": 0}, 4.0),
            ("a/(x-b)+c", {"a": 1, "b": 0, "c": 0}, 0.5),
        ]
        for formula, coefficients, expected in cases:
            with self.subTest(formula=formula):
                result = app.graph(
                    {
                        "formula": formula,
                        "confirmed": True,
                        "coefficients": coefficients,
                    }
                )
                self.assertEqual(result["point_count"], 401)
                at_two = next(y for x, y in result["points"] if x == 2)
                self.assertAlmostEqual(at_two, expected)

    def test_inverse_contains_domain_gap(self):
        result = app.graph({"formula": "1/x", "confirmed": True})
        self.assertIsNone(result["points"][200][1])
        self.assertEqual(result["domain_gaps"], 1)

    def test_plots_numbered_function_and_respects_its_domain(self):
        cosine = app.graph({"formula": "y = 2cos(3x) + 1", "confirmed": True})
        self.assertEqual(cosine["points"][200], [0.0, 3.0])
        self.assertEqual(cosine["parameters"], [])
        root = app.graph({"formula": "y = 0,5√(x) + 2", "confirmed": True})
        self.assertIsNone(root["points"][199][1])
        self.assertEqual(root["points"][280], [4.0, 3.0])

    def test_coefficient_range_is_enforced(self):
        with self.assertRaises(app.BoardError) as context:
            app.graph(
                {
                    "formula": "a*x",
                    "confirmed": True,
                    "coefficients": {"a": 10.5},
                }
            )
        self.assertEqual(context.exception.code, "COEFFICIENT_RANGE")


class HintTests(unittest.TestCase):
    def test_extracts_function_from_condition_with_other_numbers(self):
        cases = [
            ("Задача 7. Постройте график f(x) = 2cos(3x) + 1 и найдите f(2).", "2*cos(3*x)+1"),
            ("Дана функция:\nf(x) = 0,5x² − 3x + 1\nВычислите f(3).", "0.5*x**2-3*x+1"),
            ("Постройте график функции 4x² − 3x + 1.", "4*x**2-3*x+1"),
            ("При каком x функция y = x^5 равна 32?", ""),
            ("Сравните f(x) = 2x и g(x) = 3x.", ""),
            ("Решите уравнение x² − 5x + 6 = 0.", ""),
        ]
        for task, expected in cases:
            with self.subTest(task=task):
                self.assertEqual(app.extract_task_function(task), expected)

    def test_transfers_numbered_functions_without_model(self):
        error = app.BoardError("OLLAMA_UNAVAILABLE", "Ollama недоступна.", status=503)
        with patch.object(app, "_ollama_generate", side_effect=error):
            result = app.hint({"subject": "math", "task": "y=2x"})
            bare = app.hint({"subject": "math", "task": "2x+1"})
        self.assertEqual(result["graph_formula"], "2*x")
        self.assertEqual(result["hints"], [])
        self.assertEqual(bare["graph_formula"], "2*x+1")

    def test_keeps_function_from_condition_when_model_changes_coefficients(self):
        answer = {"response": json.dumps({"topic": "График", "graph_formula": "cos(x)"})}
        with patch.object(app, "_ollama_generate", return_value=(answer, 42.0)):
            result = app.hint({"subject": "math", "task": "Постройте график y = 2cos(3x) + 1."})
        self.assertEqual(result["graph_formula"], "2*cos(3*x)+1")
        self.assertEqual(result["formula"], "y = 2*cos(3*x)+1")

    def test_rejects_unknown_subject(self):
        with self.assertRaises(app.BoardError) as context:
            app.hint({"subject": "astrology", "task": "Предскажи будущее"})
        self.assertEqual(context.exception.code, "SUBJECT_INVALID")

    def test_rejects_short_task(self):
        with self.assertRaises(app.BoardError) as context:
            app.hint({"subject": "physics", "task": "x"})
        self.assertEqual(context.exception.code, "TASK_TOO_SHORT")

    def test_normalizes_model_payload(self):
        normalized = app.normalize_hint_payload(
            {
                "topic": "  Кинематика  ",
                "given": ["a = 2 м/с²", "t = 5 с"],
                "hints": ["Запишите формулу пути", "Подставьте значения"],
                "formula": "s = a·t²/2",
                "answer": "25 м",
                "note": "",
            }
        )
        self.assertEqual(normalized["topic"], "Кинематика")
        self.assertEqual(normalized["given"], ["a = 2 м/с²", "t = 5 с"])
        self.assertEqual(normalized["hints"][0], "Запишите формулу пути")
        self.assertEqual(normalized["answer"], "25 м")

    def test_reports_missing_model(self):
        error = HTTPError(
            f"{app.OLLAMA_URL}/api/generate",
            404,
            "Not Found",
            {},
            io.BytesIO(b'{"error":"model not found"}'),
        )
        with patch.object(app, "urlopen", side_effect=error):
            with self.assertRaises(app.BoardError) as context:
                app._ollama_generate({"model": app.TEXT_MODEL}, 2.0, app.TEXT_MODEL)
        self.assertEqual(context.exception.code, "OLLAMA_MODEL_MISSING")
        self.assertIn(app.TEXT_MODEL, str(context.exception))

    def test_hint_uses_local_model_response(self):
        model_answer = {
            "response": json.dumps(
                {
                    "topic": "Равноускоренное движение",
                    "given": ["a = 2 м/с²", "t = 5 с"],
                    "hints": ["Используйте s = a·t²/2", "Подставьте значения"],
                    "formula": "s = a·t²/2",
                    "answer": "25 м",
                    "note": "",
                },
                ensure_ascii=False,
            )
        }
        with patch.object(app, "_ollama_generate", return_value=(model_answer, 42.0)) as mocked:
            result = app.hint(
                {
                    "request_id": "hint-1",
                    "subject": "physics",
                    "task": "Тело движется равноускоренно с ускорением 2 м/с². Какой путь за 5 с?",
                }
            )
        self.assertEqual(result["request_id"], "hint-1")
        self.assertEqual(result["subject_label"], "Физика")
        self.assertEqual(result["topic"], "Равноускоренное движение")
        self.assertEqual(result["latency_ms"], 42)
        mocked.assert_called_once()


class ImageTests(unittest.TestCase):
    def test_returns_numeric_and_symbolic_polynomial_coefficients_for_board_selection(self):
        png_stub = b"\x89PNG\r\n\x1a\n" + b"\x00\x00\x00\x0dIHDR" + struct.pack(">II", 600, 200)
        payload = {"image_base64": base64.b64encode(png_stub).decode("ascii"), "board_selection": True}
        cases = [
            ("y = 3x − 1", [3, -1]),
            ("y = 2x² − 3x + 1", [2, -3, 1]),
            ("y = x³ + 2x² − x + 4", [1, 2, -1, 4]),
            ("y = 2x² + 5", [2, 0, 5]),
            ("y = ax³ + bx² + cx + d", [1, 0, 0, 0]),
        ]
        for formula, expected in cases:
            answer = {"response": json.dumps({"formula": formula})}
            with self.subTest(formula=formula), patch.object(
                app, "_ollama_generate", return_value=(answer, 12.0)
            ):
                self.assertEqual(app.recognize(payload)["polynomial"], expected)

        for formula, code in [("", "OCR_RESPONSE_INVALID"), ("sin(x)", "SELECTION_FUNCTION_UNSUPPORTED")]:
            answer = {"response": json.dumps({"formula": formula})}
            with self.subTest(formula=formula), patch.object(
                app, "_ollama_generate", return_value=(answer, 12.0)
            ), self.assertRaises(app.BoardError) as context:
                app.recognize(payload)
            self.assertEqual(context.exception.code, code)

    def test_recognizes_function_with_coefficients_from_full_condition(self):
        png_stub = b"\x89PNG\r\n\x1a\n" + b"\x00\x00\x00\x0dIHDR" + struct.pack(">II", 1200, 420)
        encoded = base64.b64encode(png_stub).decode("ascii")
        answer = {"response": json.dumps({"formula": "Постройте y = 2cos(3x) + 1. Найдите f(2)."})}
        with patch.object(app, "_ollama_generate", return_value=(answer, 12.0)):
            result = app.recognize({"image_base64": encoded})
        self.assertEqual(result["candidate"], "2*cos(3*x)+1")
        self.assertIs(result["confirmed"], False)

    def test_png_header_and_dimensions_are_checked(self):
        png_stub = b"\x89PNG\r\n\x1a\n" + b"\x00\x00\x00\x0dIHDR" + struct.pack(">II", 1200, 420)
        encoded = base64.b64encode(png_stub).decode("ascii")
        self.assertEqual(app._validate_png(encoded), png_stub)

    def test_non_png_is_rejected(self):
        encoded = base64.b64encode(b"not a png").decode("ascii")
        with self.assertRaises(app.BoardError) as context:
            app._validate_png(encoded)
        self.assertEqual(context.exception.code, "IMAGE_FORMAT")


class HttpApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        os.environ["SMART_BOARD_QUIET"] = "1"
        cls.server = app.SmartBoardServer(("127.0.0.1", 0), app.Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base_url = f"http://127.0.0.1:{cls.server.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=2)

    def request_json(self, path, payload=None):
        if payload is None:
            request = Request(self.base_url + path)
        else:
            request = Request(
                self.base_url + path,
                json.dumps(payload).encode("utf-8"),
                {"Content-Type": "application/json"},
                method="POST",
            )
        with urlopen(request, timeout=3) as response:
            return response.status, json.load(response), response.headers

    def test_health_and_security_headers(self):
        status, payload, headers = self.request_json("/api/health")
        self.assertEqual(status, 200)
        self.assertEqual(payload["status"], "ok")
        self.assertIn("default-src 'self'", headers["Content-Security-Policy"])

    def test_plot_endpoint(self):
        status, payload, _ = self.request_json(
            "/api/plot",
            {"request_id": "test", "formula": "x**2", "confirmed": True},
        )
        self.assertEqual(status, 200)
        self.assertEqual(payload["request_id"], "test")
        self.assertEqual(payload["points"][240], [2.0, 4.0])

    def test_plot_endpoint_rejects_unconfirmed_input(self):
        with self.assertRaises(HTTPError) as context:
            self.request_json("/api/plot", {"formula": "x", "confirmed": False})
        self.assertEqual(context.exception.code, 400)
        payload = json.loads(context.exception.read().decode("utf-8"))
        self.assertEqual(payload["code"], "CONFIRMATION_REQUIRED")

    def test_hint_endpoint_returns_structured_answer(self):
        model_answer = {
            "response": json.dumps(
                {
                    "topic": "Молярная масса",
                    "given": ["n = 0,5 моль", "M(H₂O) = 18 г/моль"],
                    "hints": ["Используйте m = n·M", "Подставьте значения"],
                    "formula": "m = n·M",
                    "answer": "9 г",
                    "note": "",
                },
                ensure_ascii=False,
            )
        }
        with patch.object(app, "_ollama_generate", return_value=(model_answer, 18.0)):
            status, payload, _ = self.request_json(
                "/api/hint",
                {
                    "request_id": "hint-http",
                    "subject": "chemistry",
                    "task": "Какова масса 0,5 моль воды H₂O?",
                },
            )
        self.assertEqual(status, 200)
        self.assertEqual(payload["request_id"], "hint-http")
        self.assertEqual(payload["subject"], "chemistry")
        self.assertEqual(payload["topic"], "Молярная масса")
        self.assertEqual(payload["answer"], "9 г")

    def test_hint_endpoint_rejects_unknown_subject(self):
        with self.assertRaises(HTTPError) as context:
            self.request_json("/api/hint", {"subject": "astrology", "task": "Предскажи будущее"})
        self.assertEqual(context.exception.code, 400)
        payload = json.loads(context.exception.read().decode("utf-8"))
        self.assertEqual(payload["code"], "SUBJECT_INVALID")


if __name__ == "__main__":
    unittest.main()
