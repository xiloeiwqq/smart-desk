"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const TEMPLATES = {
  linear: {
    formula: "a*x+b",
    label: "Прямая",
    parameters: ["a", "b"],
  },
  quadratic: {
    formula: "a*x**2+b*x+c",
    label: "Парабола",
    parameters: ["a", "b", "c"],
  },
  inverse: {
    formula: "a/(x-b)+c",
    label: "Гипербола",
    parameters: ["a", "b", "c"],
  },
};

const SUBJECTS = {
  physics: {
    label: "Физика",
    mark: "Ф",
    placeholder: "Например: тело движется равноускоренно из состояния покоя с ускорением 2 м/с². Какой путь оно пройдёт за 5 с?",
    example: "Тело движется равноускоренно из состояния покоя с ускорением 2 м/с². Какой путь оно пройдёт за 5 с?",
  },
  chemistry: {
    label: "Химия",
    mark: "Х",
    placeholder: "Например: какова масса 0,5 моль воды H₂O?",
    example: "Какова масса 0,5 моль воды H₂O?",
  },
  math: {
    label: "Математика",
    mark: "М",
    placeholder: "Например: решите уравнение x² − 5x + 6 = 0.",
    example: "Решите уравнение x² − 5x + 6 = 0.",
  },
  informatics: {
    label: "Информатика",
    mark: "И",
    placeholder: "Например: сколько единиц в двоичной записи числа 2026?",
    example: "Сколько единиц в двоичной записи числа 2026?",
  },
};

const dom = {
  presentation: $("#presentation"),
  inputScreen: $("#inputScreen"),
  graphScreen: $("#graphScreen"),
  freeScreen: $("#freeScreen"),
  freeModeButton: $("#freeModeButton"),
  freeStatus: $("#freeStatus"),
  freeStatusText: $("#freeStatusText"),
  freeSubjectButton: $("#freeSubjectButton"),
  freeSubjectMark: $("#freeSubjectMark"),
  freeSubjectName: $("#freeSubjectName"),
  freeTaskButton: $("#freeTaskButton"),
  freeHintButton: $("#freeHintButton"),
  freeToolsButton: $("#freeToolsButton"),
  subjectDialog: $("#subjectDialog"),
  taskDialog: $("#taskDialog"),
  hintDialog: $("#hintDialog"),
  freeToolsDialog: $("#freeToolsDialog"),
  hintBody: $("#hintBody"),
  subjectMenu: $("#subjectMenu"),
  taskInput: $("#taskInput"),
  taskCounter: $("#taskCounter"),
  taskExampleButton: $("#taskExampleButton"),
  freeResetButton: $("#freeResetButton"),
  hintButton: $("#hintButton"),
  hintTaskButton: $("#hintTaskButton"),
  hintButtonHint: $("#hintButtonHint"),
  hintBadge: $("#hintBadge"),
  hintEmpty: $("#hintEmpty"),
  hintEmptyTitle: $("#hintEmptyTitle"),
  hintEmptyCopy: $("#hintEmptyCopy"),
  hintResult: $("#hintResult"),
  hintTopic: $("#hintTopic"),
  hintGivenSection: $("#hintGivenSection"),
  hintGiven: $("#hintGiven"),
  hintSteps: $("#hintSteps"),
  hintFormulaSection: $("#hintFormulaSection"),
  hintFormula: $("#hintFormula"),
  hintAnswer: $("#hintAnswer"),
  hintNote: $("#hintNote"),
  freeCanvas: $("#freeCanvas"),
  freeCanvasPlaceholder: $("#freeCanvasPlaceholder"),
  freeEraserButton: $("#freeEraserButton"),
  freeUndoButton: $("#freeUndoButton"),
  freeClearButton: $("#freeClearButton"),
  freeStrokeCount: $("#freeStrokeCount"),
  modeProgress: $(".mode-progress"),
  systemPill: $("#systemPill"),
  systemText: $("#systemText"),
  writeCanvas: $("#writeCanvas"),
  writePlaceholder: $("#writePlaceholder"),
  writeEraserButton: $("#writeEraserButton"),
  penState: $("#penState"),
  undoButton: $("#undoButton"),
  clearButton: $("#clearButton"),
  strokeCount: $("#strokeCount"),
  recognizeButton: $("#recognizeButton"),
  ocrButtonHint: $("#ocrButtonHint"),
  templateList: $("#templateList"),
  formulaInput: $("#formulaInput"),
  formulaField: $("#formulaField"),
  formulaCheck: $("#formulaCheck"),
  candidateBadge: $("#candidateBadge"),
  confirmButton: $("#confirmButton"),
  graphCanvas: $("#graphCanvas"),
  graphWrap: $("#graphWrap"),
  graphEmpty: $("#graphEmpty"),
  graphTooltip: $("#graphTooltip"),
  equationChip: $("#equationChip"),
  graphFormulaLabel: $("#graphFormulaLabel"),
  pointStat: $("#pointStat"),
  gapStat: $("#gapStat"),
  resetCoefficients: $("#resetCoefficients"),
  newSessionButton: $("#newSessionButton"),
  toast: $("#toast"),
  toastText: $("#toastText"),
  toastClose: $("#toastClose"),
  helpDialog: $("#helpDialog"),
  helpButton: $("#helpButton"),
  fullscreenButton: $("#fullscreenButton"),
  backButton: $("#backButton"),
  progress: [$("#progressCompose"), $("#progressExplore")],
};

const coefficientInputs = {
  a: $("#coefficientA"),
  b: $("#coefficientB"),
  c: $("#coefficientC"),
};

const coefficientOutputs = {
  a: $("#valueA"),
  b: $("#valueB"),
  c: $("#valueC"),
};

const state = {
  strokes: [],
  activeStrokes: new Map(),
  hasInk: false,
  confirmed: false,
  points: [],
  graphResponse: null,
  graphSize: { width: 0, height: 0 },
  plotArea: null,
  hoverIndex: null,
  activeTemplate: "linear",
  parameters: ["a", "b"],
  source: "template",
  inputRevision: 0,
  formulaRevision: 0,
  ocrSequence: 0,
  plotSequence: 0,
  ocrController: null,
  plotController: null,
  ocrReady: false,
  hintReady: false,
  subject: "physics",
  hintController: null,
  hintSequence: 0,
  hintLoading: false,
  hintData: null,
  freeStrokes: [],
  freeActiveStrokes: new Map(),
  freeHasInk: false,
  toastTimer: null,
  plotTimer: null,
};

const ERASER_RADIUS = 13;
const writeContext = dom.writeCanvas.getContext("2d", { willReadFrequently: true });
const graphContext = dom.graphCanvas.getContext("2d");
const freeContext = dom.freeCanvas.getContext("2d", { willReadFrequently: true });


function formatNumber(value) {
  const number = Number(value);
  if (Object.is(number, -0)) return "0";
  return Number.isInteger(number) ? String(number) : number.toFixed(1).replace(".", ",");
}


function coefficients() {
  return Object.fromEntries(
    Object.entries(coefficientInputs).map(([name, input]) => [name, Number(input.value)]),
  );
}


function normalizeClientFormula(value) {
  let formula = value.trim()
    .replaceAll("−", "-")
    .replaceAll("×", "*")
    .replaceAll("·", "*")
    .replaceAll("÷", "/")
    .replaceAll("²", "**2")
    .replaceAll("³", "**3")
    .replaceAll("^", "**")
    .replace(/\s+/g, "");
  if (formula.includes("=")) formula = formula.split("=").slice(1).join("=");
  return formula;
}


function prettyFormula(formula) {
  return formula
    .replaceAll("**2", "²")
    .replaceAll("**3", "³")
    .replaceAll("*", "·")
    .replaceAll("-", "−");
}


function equationWithValues() {
  const formula = normalizeClientFormula(dom.formulaInput.value);
  const { a, b, c } = coefficients();
  const n = formatNumber;
  if (formula === TEMPLATES.linear.formula) {
    return `y = ${n(a)}·x ${b < 0 ? "−" : "+"} ${n(Math.abs(b))}`;
  }
  if (formula === TEMPLATES.quadratic.formula) {
    return `y = ${n(a)}·x² ${b < 0 ? "−" : "+"} ${n(Math.abs(b))}·x ${c < 0 ? "−" : "+"} ${n(Math.abs(c))}`;
  }
  if (formula === TEMPLATES.inverse.formula) {
    return `y = ${n(a)}/(x ${b < 0 ? "+" : "−"} ${n(Math.abs(b))}) ${c < 0 ? "−" : "+"} ${n(Math.abs(c))}`;
  }
  let display = prettyFormula(formula);
  for (const [name, value] of Object.entries({ a, b, c })) {
    display = display.replace(new RegExp(`\\b${name}\\b`, "g"), `(${n(value)})`);
  }
  return `y = ${display}`;
}


function updateEquationLabels() {
  const equation = equationWithValues();
  dom.equationChip.textContent = equation;
  dom.graphFormulaLabel.textContent = equation;
}


function setProgress(step) {
  const visibleStep = step >= 3 ? 2 : 1;
  dom.progress.forEach((item, index) => {
    item.classList.toggle("is-active", index === visibleStep - 1);
    item.classList.toggle("is-complete", index < visibleStep - 1);
  });
}


function showScreen(screen) {
  const target = screen === "graph" || screen === "free" ? screen : "input";
  const showInput = target === "input";
  const showGraph = target === "graph";
  const showFree = target === "free";
  dom.presentation.dataset.screen = target;
  dom.inputScreen.toggleAttribute("inert", !showInput);
  dom.graphScreen.toggleAttribute("inert", !showGraph);
  dom.freeScreen.toggleAttribute("inert", !showFree);
  dom.inputScreen.setAttribute("aria-hidden", String(!showInput));
  dom.graphScreen.setAttribute("aria-hidden", String(!showGraph));
  dom.freeScreen.setAttribute("aria-hidden", String(!showFree));
  dom.modeProgress.classList.toggle("is-hidden", showFree);
  dom.modeProgress.setAttribute("aria-hidden", String(showFree));
  dom.freeModeButton.classList.toggle("is-active", showFree);
  dom.freeModeButton.setAttribute("aria-pressed", String(showFree));
  $("span", dom.freeModeButton).textContent = showFree ? "К формуле" : "Свободный режим";
  dom.freeModeButton.setAttribute(
    "aria-label",
    showFree ? "Вернуться к формуле" : "Открыть свободный режим с подсказками",
  );
  if (showGraph) {
    window.requestAnimationFrame(resizeGraphCanvas);
    window.setTimeout(resizeGraphCanvas, 740);
  }
}


function showToast(message, type = "info", duration = 4200) {
  clearTimeout(state.toastTimer);
  dom.toastText.textContent = message;
  dom.toast.classList.toggle("is-error", type === "error");
  dom.toast.classList.add("is-visible");
  state.toastTimer = window.setTimeout(() => dom.toast.classList.remove("is-visible"), duration);
}


function setGraphEmpty(title = "График ждёт подтверждения", copy = "Вернитесь к формуле и подтвердите её") {
  $("strong", dom.graphEmpty).textContent = title;
  $("small", dom.graphEmpty).textContent = copy;
  dom.graphEmpty.classList.remove("is-hidden");
}


function clearGraph(message = true) {
  state.points = [];
  state.graphResponse = null;
  state.hoverIndex = null;
  dom.graphTooltip.classList.remove("is-visible");
  if (message) setGraphEmpty();
  dom.pointStat.textContent = "401 точка";
  dom.gapStat.textContent = "Разрывов нет";
  drawGraph();
}


function setConfirmed(confirmed) {
  state.confirmed = confirmed;
  dom.formulaField.classList.toggle("is-confirmed", confirmed);
  dom.confirmButton.classList.toggle("is-confirmed", confirmed);
  $("span", dom.confirmButton).textContent = confirmed ? "Формула подтверждена" : "Подтвердить и показать график";
}


function invalidateConfirmation({ clear = true, advance = true } = {}) {
  if (advance) state.formulaRevision += 1;
  if (state.plotController) state.plotController.abort();
  clearTimeout(state.plotTimer);
  setConfirmed(false);
  if (clear) clearGraph();
  setProgress(state.hasInk ? 2 : 1);
}


function updateParameterCards(parameters = state.parameters) {
  state.parameters = parameters;
  $$(".coefficient-card").forEach((card) => {
    const used = parameters.includes(card.dataset.parameter);
    card.classList.toggle("is-unused", !used);
    $("input", card).disabled = !used;
  });
}


function selectTemplateVisual(id) {
  state.activeTemplate = id;
  $$(".template-card", dom.templateList).forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.template === id);
  });
}


function inferTemplate(formula) {
  const normalized = normalizeClientFormula(formula);
  return Object.entries(TEMPLATES).find(([, item]) => item.formula === normalized)?.[0] ?? null;
}


function updateSourceBadge(source) {
  state.source = source;
  dom.candidateBadge.classList.toggle("is-ocr", source === "ocr");
  dom.candidateBadge.textContent = source === "ocr" ? "Распознано" : source === "manual" ? "Исправлено" : "Шаблон";
}


function resetCoefficientValues() {
  coefficientInputs.a.value = "1";
  coefficientInputs.b.value = "0";
  coefficientInputs.c.value = "0";
  updateCoefficientUI();
}


function updateCoefficientUI() {
  for (const [name, input] of Object.entries(coefficientInputs)) {
    coefficientOutputs[name].textContent = formatNumber(input.value);
    const progress = ((Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100;
    input.style.setProperty("--range-progress", `${progress}%`);
  }
  updateEquationLabels();
}


function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
    pressure: event.pointerType === "mouse" ? 0.5 : Math.max(0.18, event.pressure || 0.5),
  };
}


function strokeLabel(count) {
  return count === 0 ? "Холст пуст" : `${count} ${count === 1 ? "штрих" : count < 5 ? "штриха" : "штрихов"}`;
}


function toggleEraser(canvas, button) {
  const active = canvas.classList.toggle("is-erasing");
  button.setAttribute("aria-pressed", String(active));
}


function startCanvasStroke(canvas, event, activeStrokes, strokes, hasInk) {
  if (event.button !== 0 || activeStrokes.has(event.pointerId)) return;
  const isErasing = canvas.classList.contains("is-erasing");
  if (isErasing && !hasInk) return;
  event.preventDefault();
  canvas.setPointerCapture(event.pointerId);
  const stroke = { points: [canvasPoint(canvas, event)] };
  if (isErasing) {
    stroke.eraserScale = {
      x: canvas.width / canvas.clientWidth,
      y: canvas.height / canvas.clientHeight,
    };
  }
  activeStrokes.set(event.pointerId, stroke);
  strokes.push(stroke);
  return stroke;
}


function appendCanvasStroke(canvas, event, activeStrokes) {
  const stroke = activeStrokes.get(event.pointerId);
  if (!stroke) return false;
  event.preventDefault();
  const samples = event.getCoalescedEvents?.();
  const pointCount = stroke.points.length;
  let last = stroke.points.at(-1);
  for (const sample of samples?.length ? samples : [event]) {
    const point = canvasPoint(canvas, sample);
    if (point.x === last.x && point.y === last.y) continue;
    stroke.points.push(point);
    last = point;
  }
  return stroke.points.length !== pointCount;
}


function finishCanvasStroke(canvas, event, activeStrokes) {
  const stroke = activeStrokes.get(event.pointerId);
  if (!stroke) return false;
  activeStrokes.delete(event.pointerId);
  if (event.type === "pointerup") {
    const last = stroke.points.at(-1);
    const end = canvasPoint(canvas, event);
    if (end.x !== last.x || end.y !== last.y) {
      stroke.points.push({ ...end, pressure: last.pressure });
    }
  }
  return true;
}


function paintErasure(context, points, scale) {
  context.save();
  context.globalCompositeOperation = "destination-out";
  context.scale(scale.x, scale.y);
  context.beginPath();
  const first = points[0];
  if (points.length === 1) {
    context.arc(first.x / scale.x, first.y / scale.y, ERASER_RADIUS, 0, Math.PI * 2);
    context.fill();
  } else {
    context.lineWidth = ERASER_RADIUS * 2;
    context.moveTo(first.x / scale.x, first.y / scale.y);
    for (let index = 1; index < points.length; index += 1) {
      const point = points[index];
      context.lineTo(point.x / scale.x, point.y / scale.y);
    }
    context.stroke();
  }
  context.restore();
}


function paintDrawing(context, strokes, color, dotRadius, lineWidth, pressureWidth) {
  const { width, height } = context.canvas;
  context.clearRect(0, 0, width, height);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = color;
  context.fillStyle = color;
  let penCount = 0;

  for (const { points, eraserScale } of strokes) {
    if (eraserScale) {
      paintErasure(context, points, eraserScale);
      continue;
    }
    penCount += 1;
    if (points.length === 1) {
      context.beginPath();
      context.arc(points[0].x, points[0].y, dotRadius, 0, Math.PI * 2);
      context.fill();
      continue;
    }
    for (let index = 1; index < points.length; index += 1) {
      const previous = points[index - 1];
      const current = points[index];
      context.beginPath();
      context.lineWidth = lineWidth + current.pressure * pressureWidth;
      context.moveTo(previous.x, previous.y);
      context.lineTo(current.x, current.y);
      context.stroke();
    }
  }
  return penCount;
}


function hasVisibleInk(context) {
  const { width, height } = context.canvas;
  const pixels = context.getImageData(0, 0, width, height).data;
  for (let alpha = 3; alpha < pixels.length; alpha += 4) {
    if (pixels[alpha] !== 0) return true;
  }
  return false;
}


function updatePenState() {
  const active = [...state.activeStrokes.values()].at(-1);
  dom.penState.classList.toggle("is-drawing", Boolean(active));
  let label = dom.writeCanvas.classList.contains("is-erasing") ? "Ластик готов" : "Перо готово";
  if (active) label = active.eraserScale ? "Стираем…" : "Рисуем…";
  dom.penState.lastChild.textContent = ` ${label}`;
}


function renderWriting(checkInk = true) {
  const count = paintDrawing(writeContext, state.strokes, "#10261e", 3.5, 4.5, 4);
  const hasErasure = count !== state.strokes.length;
  if (!hasErasure) state.hasInk = count > 0;
  else if (checkInk) state.hasInk = hasVisibleInk(writeContext);
  const hasActions = state.strokes.length > 0;
  dom.writePlaceholder.classList.toggle("is-hidden", state.hasInk);
  dom.undoButton.disabled = !hasActions || state.activeStrokes.size > 0;
  dom.clearButton.disabled = !hasActions;
  dom.recognizeButton.disabled = !state.hasInk || state.activeStrokes.size > 0
    || dom.recognizeButton.classList.contains("is-loading");
  dom.strokeCount.textContent = state.hasInk && hasErasure ? "Есть запись" : strokeLabel(state.hasInk ? count : 0);
}


function beginStroke(event) {
  const stroke = startCanvasStroke(dom.writeCanvas, event, state.activeStrokes, state.strokes, state.hasInk);
  if (!stroke) return;
  if (!stroke.eraserScale) state.hasInk = true;
  state.inputRevision += 1;
  if (state.ocrController) state.ocrController.abort();
  invalidateConfirmation();
  updatePenState();
  renderWriting(false);
}


function extendStroke(event) {
  if (appendCanvasStroke(dom.writeCanvas, event, state.activeStrokes)) renderWriting(false);
}


function endStroke(event) {
  if (!finishCanvasStroke(dom.writeCanvas, event, state.activeStrokes)) return;
  updatePenState();
  renderWriting();
}


function undoStroke() {
  if (dom.undoButton.disabled) return;
  state.strokes.pop();
  state.inputRevision += 1;
  if (state.ocrController) state.ocrController.abort();
  invalidateConfirmation();
  renderWriting();
}


function clearWriting(invalidate = true) {
  for (const pointerId of state.activeStrokes.keys()) {
    if (dom.writeCanvas.hasPointerCapture(pointerId)) {
      dom.writeCanvas.releasePointerCapture(pointerId);
    }
  }
  state.strokes = [];
  state.activeStrokes.clear();
  updatePenState();
  state.inputRevision += 1;
  if (state.ocrController) state.ocrController.abort();
  if (invalidate) invalidateConfirmation();
  renderWriting();
}


async function postJSON(url, body, signal) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("Сервер вернул непонятный ответ.");
  }
  if (!response.ok) {
    const error = new Error(data.error || "Запрос не выполнен.");
    error.code = data.code;
    throw error;
  }
  return data;
}


async function recognizeWriting() {
  if (!state.hasInk) {
    showToast("Сначала напишите формулу на доске.", "error");
    return;
  }
  if (state.ocrController) state.ocrController.abort();
  state.ocrController = new AbortController();
  const sequence = ++state.ocrSequence;
  const inputRevision = state.inputRevision;
  const requestId = `ocr-${Date.now()}-${sequence}`;

  invalidateConfirmation();
  dom.recognizeButton.disabled = true;
  dom.recognizeButton.classList.add("is-loading");
  $("strong", dom.recognizeButton).textContent = "Читаю формулу…";
  dom.ocrButtonHint.textContent = "это может занять несколько секунд";

  try {
    const snapshot = document.createElement("canvas");
    snapshot.width = dom.writeCanvas.width;
    snapshot.height = dom.writeCanvas.height;
    const context = snapshot.getContext("2d", { alpha: false });
    context.fillStyle = "#f8faf5";
    context.fillRect(0, 0, snapshot.width, snapshot.height);
    context.drawImage(dom.writeCanvas, 0, 0);
    const image = snapshot.toDataURL("image/png").split(",")[1];
    const result = await postJSON(
      "/api/recognize",
      { request_id: requestId, image_base64: image },
      state.ocrController.signal,
    );
    if (sequence !== state.ocrSequence || inputRevision !== state.inputRevision || result.request_id !== requestId) return;

    dom.formulaInput.value = result.candidate;
    state.formulaRevision += 1;
    updateSourceBadge("ocr");
    const template = inferTemplate(result.candidate);
    if (template) selectTemplateVisual(template);
    updateParameterCards(result.parameters || TEMPLATES[template]?.parameters || []);
    updateEquationLabels();
    setProgress(2);
    showToast(`Формула распознана за ${(result.latency_ms / 1000).toFixed(1).replace(".", ",")} с. Проверьте её перед построением.`);
    dom.formulaInput.focus();
    dom.formulaInput.select();
  } catch (error) {
    if (error.name !== "AbortError") {
      const suffix = error.code === "OLLAMA_UNAVAILABLE" ? " Можно выбрать пример или ввести формулу вручную." : "";
      showToast(`${error.message}${suffix}`, "error", 6500);
      setProgress(2);
    }
  } finally {
    if (sequence === state.ocrSequence) {
      dom.recognizeButton.classList.remove("is-loading");
      $("strong", dom.recognizeButton).textContent = "Распознать запись";
      dom.ocrButtonHint.textContent = state.ocrReady
        ? "локальная модель · данные не покидают компьютер"
        : "ручной ввод доступен без модели";
      dom.recognizeButton.disabled = !state.hasInk || state.activeStrokes.size > 0;
    }
  }
}


function applyTemplate(id) {
  const template = TEMPLATES[id];
  if (!template) return;
  dom.formulaInput.value = template.formula;
  dom.formulaInput.blur();
  selectTemplateVisual(id);
  updateSourceBadge("template");
  resetCoefficientValues();
  updateParameterCards(template.parameters);
  state.formulaRevision += 1;
  invalidateConfirmation({ advance: false });
  setProgress(2);
}


async function requestPlot({ isConfirmation = false, quiet = false } = {}) {
  const formula = dom.formulaInput.value.trim();
  if (!formula) {
    showToast("Введите формулу перед построением.", "error");
    return;
  }

  if (state.plotController) state.plotController.abort();
  state.plotController = new AbortController();
  const sequence = ++state.plotSequence;
  const revision = state.formulaRevision;
  const requestId = `plot-${Date.now()}-${sequence}`;

  dom.confirmButton.disabled = true;
  $("span", dom.confirmButton).textContent = isConfirmation ? "Проверяю формулу…" : "Пересчитываю…";

  try {
    const result = await postJSON(
      "/api/plot",
      {
        request_id: requestId,
        formula,
        confirmed: true,
        coefficients: coefficients(),
      },
      state.plotController.signal,
    );
    if (sequence !== state.plotSequence || revision !== state.formulaRevision || result.request_id !== requestId) return;

    dom.formulaInput.value = result.formula;
    state.points = result.points;
    state.graphResponse = result;
    updateParameterCards(result.parameters || []);
    setConfirmed(true);
    dom.graphEmpty.classList.add("is-hidden");
    dom.pointStat.textContent = `${result.point_count} точка`;
    dom.gapStat.textContent = result.domain_gaps
      ? `Разрывов: ${result.domain_gaps}`
      : "Разрывов нет";
    updateEquationLabels();
    drawGraph();
    setProgress(3);
    showScreen("graph");
    if (!quiet) showToast(result.domain_gaps ? "График построен. Разрыв области определения показан пропуском." : "График построен — попробуйте изменить коэффициенты.");
  } catch (error) {
    if (error.name !== "AbortError") {
      setConfirmed(false);
      setGraphEmpty("Формула требует исправления", "Проверьте запись и подтвердите ещё раз");
      showToast(error.message, "error", 5600);
      setProgress(2);
    }
  } finally {
    if (sequence === state.plotSequence) {
      dom.confirmButton.disabled = false;
      $("span", dom.confirmButton).textContent = state.confirmed ? "Формула подтверждена" : "Подтвердить и показать график";
    }
  }
}


function schedulePlot() {
  if (!state.confirmed) return;
  clearTimeout(state.plotTimer);
  state.plotTimer = window.setTimeout(() => requestPlot({ quiet: true }), 85);
}


function resizeGraphCanvas() {
  const rect = dom.graphCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(rect.width * dpr);
  const pixelHeight = Math.round(rect.height * dpr);
  if (dom.graphCanvas.width !== pixelWidth || dom.graphCanvas.height !== pixelHeight) {
    dom.graphCanvas.width = pixelWidth;
    dom.graphCanvas.height = pixelHeight;
  }
  state.graphSize = { width: rect.width, height: rect.height, dpr };
  graphContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawGraph();
}


function drawGraph() {
  const { width, height, dpr = 1 } = state.graphSize;
  if (!width || !height) return;
  graphContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  graphContext.clearRect(0, 0, width, height);

  const margin = {
    left: Math.max(35, width * 0.055),
    right: 15,
    top: 14,
    bottom: Math.max(27, height * 0.07),
  };
  const plot = {
    left: margin.left,
    top: margin.top,
    width: width - margin.left - margin.right,
    height: height - margin.top - margin.bottom,
  };
  state.plotArea = plot;
  const mapX = (x) => plot.left + ((x + 10) / 20) * plot.width;
  const mapY = (y) => plot.top + ((10 - y) / 20) * plot.height;

  graphContext.fillStyle = "#fbfcfa";
  graphContext.fillRect(0, 0, width, height);

  graphContext.save();
  graphContext.beginPath();
  graphContext.rect(plot.left, plot.top, plot.width, plot.height);
  graphContext.clip();

  for (let value = -10; value <= 10; value += 1) {
    const major = value % 5 === 0;
    graphContext.beginPath();
    graphContext.strokeStyle = major ? "#d9e0db" : "#edf0ed";
    graphContext.lineWidth = major ? 1 : 0.7;
    graphContext.moveTo(mapX(value), plot.top);
    graphContext.lineTo(mapX(value), plot.top + plot.height);
    graphContext.moveTo(plot.left, mapY(value));
    graphContext.lineTo(plot.left + plot.width, mapY(value));
    graphContext.stroke();
  }

  graphContext.strokeStyle = "#809087";
  graphContext.lineWidth = 1.15;
  graphContext.beginPath();
  graphContext.moveTo(plot.left, mapY(0));
  graphContext.lineTo(plot.left + plot.width, mapY(0));
  graphContext.moveTo(mapX(0), plot.top);
  graphContext.lineTo(mapX(0), plot.top + plot.height);
  graphContext.stroke();

  if (state.points.length) {
    graphContext.beginPath();
    graphContext.lineWidth = Math.max(2, width / 420);
    graphContext.strokeStyle = "#166044";
    graphContext.lineCap = "round";
    graphContext.lineJoin = "round";
    let drawing = false;
    let previousY = null;
    for (const [x, y] of state.points) {
      const visible = y !== null && y >= -10.3 && y <= 10.3;
      const discontinuity = previousY !== null && y !== null && Math.abs(y - previousY) > 12;
      if (!visible || discontinuity) {
        drawing = false;
        previousY = y;
        continue;
      }
      const px = mapX(x);
      const py = mapY(y);
      if (!drawing) graphContext.moveTo(px, py);
      else graphContext.lineTo(px, py);
      drawing = true;
      previousY = y;
    }
    graphContext.stroke();

    if (state.hoverIndex !== null) {
      const point = state.points[state.hoverIndex];
      if (point && point[1] !== null && point[1] >= -10 && point[1] <= 10) {
        const [x, y] = point;
        graphContext.beginPath();
        graphContext.fillStyle = "#d8ff68";
        graphContext.strokeStyle = "#123a2d";
        graphContext.lineWidth = 2;
        graphContext.arc(mapX(x), mapY(y), 4.5, 0, Math.PI * 2);
        graphContext.fill();
        graphContext.stroke();
      }
    }
  }
  graphContext.restore();

  graphContext.fillStyle = "#8c9992";
  graphContext.font = `${Math.max(8, width / 105)}px ${getComputedStyle(document.documentElement).getPropertyValue("--mono")}`;
  graphContext.textAlign = "center";
  graphContext.textBaseline = "top";
  for (const value of [-10, -5, 0, 5, 10]) {
    graphContext.fillText(String(value).replace("-", "−"), mapX(value), plot.top + plot.height + 7);
  }
  graphContext.textAlign = "right";
  graphContext.textBaseline = "middle";
  for (const value of [-10, -5, 5, 10]) {
    graphContext.fillText(String(value).replace("-", "−"), plot.left - 7, mapY(value));
  }
  graphContext.fillStyle = "#53665c";
  graphContext.font = `italic ${Math.max(10, width / 82)}px Georgia, serif`;
  graphContext.textAlign = "right";
  graphContext.fillText("x", plot.left + plot.width - 4, mapY(0) - 10);
  graphContext.textAlign = "left";
  graphContext.fillText("y", mapX(0) + 7, plot.top + 4);
}


function graphPointerMove(event) {
  if (!state.points.length || !state.plotArea) return;
  const rect = dom.graphCanvas.getBoundingClientRect();
  const localX = event.clientX - rect.left;
  const localY = event.clientY - rect.top;
  const plot = state.plotArea;
  if (localX < plot.left || localX > plot.left + plot.width || localY < plot.top || localY > plot.top + plot.height) {
    hideGraphTooltip();
    return;
  }
  const x = -10 + ((localX - plot.left) / plot.width) * 20;
  const index = Math.max(0, Math.min(state.points.length - 1, Math.round((x + 10) / 0.05)));
  state.hoverIndex = index;
  const [pointX, pointY] = state.points[index];
  dom.graphTooltip.textContent = pointY === null
    ? `x = ${formatNumber(pointX)} · не определено`
    : `x = ${formatNumber(pointX)} · y = ${formatNumber(Math.round(pointY * 100) / 100)}`;
  dom.graphTooltip.style.left = `${localX}px`;
  dom.graphTooltip.style.top = `${localY}px`;
  dom.graphTooltip.classList.add("is-visible");
  drawGraph();
}


function hideGraphTooltip() {
  state.hoverIndex = null;
  dom.graphTooltip.classList.remove("is-visible");
  drawGraph();
}


async function checkSystem() {
  dom.systemPill.className = "system-pill";
  updateFreeStatus(null, "Проверка помощника…");
  try {
    const healthResponse = await fetch("/api/health", { cache: "no-store" });
    if (!healthResponse.ok) throw new Error("health");
    const ocrResponse = await fetch("/api/ocr-status", { cache: "no-store" });
    if (!ocrResponse.ok) throw new Error("ocr-status");
    const ocr = await ocrResponse.json();
    state.ocrReady = Boolean(ocr.available && ocr.model_ready);
    state.hintReady = Boolean(ocr.available && (ocr.text_model_ready ?? ocr.model_ready));
    if (state.ocrReady) {
      dom.systemPill.classList.add("is-ready");
      dom.systemText.textContent = "OCR готов";
      dom.ocrButtonHint.textContent = "локальная модель · данные не покидают компьютер";
    } else {
      dom.systemPill.classList.add("is-partial");
      dom.systemText.textContent = ocr.available ? "Нужна OCR-модель" : "Ручной режим";
      dom.ocrButtonHint.textContent = ocr.available ? "загрузите модель для распознавания" : "ручной ввод доступен без модели";
    }
    if (state.hintReady) {
      updateFreeStatus("ready", "Помощник готов");
      dom.hintButtonHint.textContent = "локальная модель разберёт условие";
    } else {
      updateFreeStatus(
        ocr.available ? "partial" : "error",
        ocr.available ? "Нужна модель для подсказок" : "Ollama не запущена",
      );
      dom.hintButtonHint.textContent = ocr.available
        ? "загрузите модель для подсказок"
        : "запустите Ollama для подсказок";
    }
  } catch {
    state.ocrReady = false;
    state.hintReady = false;
    dom.systemPill.classList.add("is-error");
    dom.systemText.textContent = "Сервер недоступен";
    dom.ocrButtonHint.textContent = "проверьте локальный сервер";
    updateFreeStatus("error", "Сервер недоступен");
    dom.hintButtonHint.textContent = "проверьте локальный сервер";
  }
}


function resetSession() {
  if (state.ocrController) state.ocrController.abort();
  if (state.plotController) state.plotController.abort();
  state.ocrSequence += 1;
  state.plotSequence += 1;
  state.formulaRevision += 1;
  clearWriting(false);
  dom.formulaInput.value = TEMPLATES.linear.formula;
  selectTemplateVisual("linear");
  updateSourceBadge("template");
  resetCoefficientValues();
  updateParameterCards(TEMPLATES.linear.parameters);
  setConfirmed(false);
  clearGraph();
  setProgress(1);
  showScreen("input");
  showToast("Доска очищена. Можно начать новый эксперимент.");
}


function resizeFreeCanvas() {
  const { clientWidth, clientHeight } = dom.freeCanvas;
  if (!clientWidth || !clientHeight) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(clientWidth * scale);
  const height = Math.round(clientHeight * scale);
  if (dom.freeCanvas.width === width && dom.freeCanvas.height === height) return;
  const scaleX = width / dom.freeCanvas.width;
  const scaleY = height / dom.freeCanvas.height;
  for (const { points, eraserScale } of state.freeStrokes) {
    for (const point of points) {
      point.x *= scaleX;
      point.y *= scaleY;
    }
    if (eraserScale) {
      eraserScale.x *= scaleX;
      eraserScale.y *= scaleY;
    }
  }
  dom.freeCanvas.width = width;
  dom.freeCanvas.height = height;
  renderFreeWriting();
}


function renderFreeWriting(checkInk = true) {
  const scale = dom.freeCanvas.width / dom.freeCanvas.clientWidth;
  const count = paintDrawing(freeContext, state.freeStrokes, "#16352b", 2.6 * scale, 3.4 * scale, 3.4 * scale);
  const hasErasure = count !== state.freeStrokes.length;
  if (!hasErasure) state.freeHasInk = count > 0;
  else if (checkInk) state.freeHasInk = hasVisibleInk(freeContext);
  const hasActions = state.freeStrokes.length > 0;
  dom.freeCanvasPlaceholder.classList.toggle("is-hidden", state.freeHasInk);
  dom.freeUndoButton.disabled = !hasActions || state.freeActiveStrokes.size > 0;
  dom.freeClearButton.disabled = !hasActions;
  dom.freeStrokeCount.textContent = state.freeHasInk && hasErasure ? "Есть запись" : strokeLabel(state.freeHasInk ? count : 0);
}


function beginFreeStroke(event) {
  const stroke = startCanvasStroke(dom.freeCanvas, event, state.freeActiveStrokes, state.freeStrokes, state.freeHasInk);
  if (!stroke) return;
  if (!stroke.eraserScale) state.freeHasInk = true;
  renderFreeWriting(false);
}


function extendFreeStroke(event) {
  if (appendCanvasStroke(dom.freeCanvas, event, state.freeActiveStrokes)) renderFreeWriting(false);
}


function endFreeStroke(event) {
  if (!finishCanvasStroke(dom.freeCanvas, event, state.freeActiveStrokes)) return;
  renderFreeWriting();
}


function undoFreeStroke() {
  if (dom.freeUndoButton.disabled) return;
  state.freeStrokes.pop();
  renderFreeWriting();
}


function clearFreeWriting() {
  for (const pointerId of state.freeActiveStrokes.keys()) {
    if (dom.freeCanvas.hasPointerCapture(pointerId)) {
      dom.freeCanvas.releasePointerCapture(pointerId);
    }
  }
  state.freeStrokes = [];
  state.freeActiveStrokes.clear();
  renderFreeWriting();
}


function updateTaskCounter() {
  dom.taskCounter.textContent = `${dom.taskInput.value.length} / 2000`;
  const task = dom.taskInput.value.trim().replace(/\s+/g, " ");
  dom.freeTaskButton.classList.toggle("has-task", Boolean(task));
  dom.freeTaskButton.title = (task.length > 80 ? `${task.slice(0, 80)}…` : task) || "Добавить условие задачи";
}


function updateHintSummary(text) {
  dom.freeHintButton.classList.toggle("has-result", Boolean(state.hintData));
  dom.freeHintButton.title = text;
}


function openBoardDialog(dialog, focusTarget) {
  if (dialog.open) return;
  dialog.showModal();
  focusTarget?.focus();
}


function updateHintButton() {
  const hasTask = dom.taskInput.value.trim().length >= 8;
  dom.hintButton.hidden = !hasTask;
  dom.hintButton.disabled = state.hintLoading || !hasTask;
  dom.hintTaskButton.hidden = hasTask;
  dom.freeHintButton.classList.toggle("is-loading", state.hintLoading);
}


function restoreHintButton() {
  state.hintLoading = false;
  dom.hintButton.classList.remove("is-loading");
  $("strong", dom.hintButton).textContent = "Получить подсказку";
  dom.hintButtonHint.textContent = state.hintReady
    ? "локальная модель разберёт условие"
    : "нужна локальная модель";
  updateHintButton();
}


function resetHintPanel(
  title = "Помощник готов помочь",
  copy = "Опишите условие задачи, чтобы получить пошаговый разбор.",
) {
  state.hintData = null;
  dom.hintResult.hidden = true;
  dom.hintEmpty.classList.remove("is-hidden", "is-loading");
  dom.hintEmptyTitle.textContent = title;
  dom.hintEmptyCopy.textContent = copy;
  dom.hintBadge.className = "candidate-badge";
  dom.hintBadge.textContent = "Ожидание";
  dom.hintTopic.textContent = "";
  dom.hintGiven.replaceChildren();
  dom.hintSteps.replaceChildren();
  dom.hintFormula.textContent = "";
  dom.hintFormulaSection.hidden = false;
  dom.hintGivenSection.hidden = false;
  dom.hintAnswer.textContent = "";
  dom.hintNote.textContent = "";
  dom.hintNote.hidden = true;
  updateHintSummary("Получить подсказку");
}


function cancelHint({ clear = false } = {}) {
  if (state.hintController) state.hintController.abort();
  state.hintController = null;
  state.hintSequence += 1;
  if (state.hintLoading) restoreHintButton();
  if (clear) resetHintPanel();
}


function selectSubject(subject) {
  const item = SUBJECTS[subject];
  if (!item) return;
  const changed = state.subject !== subject;
  state.subject = subject;
  $$(".subject-card", dom.subjectMenu).forEach((button) => {
    const selected = button.dataset.subject === subject;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  dom.freeSubjectButton.dataset.subject = subject;
  dom.freeSubjectMark.textContent = item.mark;
  dom.freeSubjectName.textContent = item.label;
  dom.freeSubjectButton.setAttribute("aria-label", `Предмет: ${item.label.toLowerCase()}`);
  dom.taskInput.placeholder = item.placeholder;
  if (changed) cancelHint({ clear: true });
  if (dom.subjectDialog.open) dom.subjectDialog.close();
}


function fillHintList(element, items, emptyText) {
  element.replaceChildren();
  const values = items.length ? items : [emptyText];
  for (const value of values) {
    const item = document.createElement("li");
    item.textContent = value;
    element.append(item);
  }
}


function renderHint(result) {
  state.hintData = result;
  dom.hintEmpty.classList.add("is-hidden");
  dom.hintEmpty.classList.remove("is-loading");
  dom.hintResult.hidden = false;
  dom.hintBadge.className = "candidate-badge is-ocr";
  dom.hintBadge.textContent = result.subject_label || SUBJECTS[state.subject]?.label || "Готово";
  dom.hintTopic.textContent = result.topic || "Задача";
  fillHintList(
    dom.hintGiven,
    Array.isArray(result.given) ? result.given : [],
    "В условии нет явных числовых данных.",
  );
  fillHintList(
    dom.hintSteps,
    Array.isArray(result.hints) ? result.hints : [],
    "Модель не вернула шаги. Уточните условие и попробуйте снова.",
  );
  dom.hintGivenSection.hidden = false;
  dom.hintFormula.textContent = result.formula || "";
  dom.hintFormulaSection.hidden = !result.formula;
  dom.hintAnswer.textContent = result.answer || "Модель не привела итоговый ответ.";
  dom.hintNote.textContent = result.note || "";
  dom.hintNote.hidden = !result.note;
  dom.hintResult.scrollTop = 0;
  dom.hintBody.scrollTop = 0;
  updateHintSummary(result.topic ? `Разбор: ${result.topic}` : "Разбор готов");
}


function showHintLoading() {
  dom.hintResult.hidden = true;
  dom.hintEmpty.classList.remove("is-hidden");
  dom.hintEmpty.classList.add("is-loading");
  dom.hintEmptyTitle.textContent = "Разбираю условие…";
  dom.hintEmptyCopy.textContent = "Локальная модель определяет тип задачи и готовит шаги решения.";
  dom.hintBadge.className = "candidate-badge is-ocr";
  dom.hintBadge.textContent = "Анализ…";
  updateHintSummary("Разбираю условие…");
}


function showHintError(error) {
  state.hintData = null;
  dom.hintResult.hidden = true;
  dom.hintEmpty.classList.remove("is-hidden", "is-loading");
  dom.hintBadge.className = "candidate-badge";
  dom.hintBadge.textContent = "Ошибка";
  dom.hintEmptyTitle.textContent = "Не удалось получить подсказку";
  const suffix = error.code === "HINT_RESPONSE_INVALID" ? " Попробуйте переформулировать условие." : "";
  dom.hintEmptyCopy.textContent = `${error.message}${suffix}`;
  updateHintSummary("Повторить попытку");
}


async function requestHint() {
  const task = dom.taskInput.value.trim();
  if (task.length < 8) {
    showToast("Опишите задачу подробнее — минимум 8 символов.", "error");
    openBoardDialog(dom.taskDialog, dom.taskInput);
    return;
  }

  openBoardDialog(dom.hintDialog);
  if (state.hintLoading) return;

  if (state.hintController) state.hintController.abort();
  state.hintController = new AbortController();
  const sequence = ++state.hintSequence;
  const requestId = `hint-${Date.now()}-${sequence}`;
  const controller = state.hintController;

  state.hintLoading = true;
  updateHintButton();
  dom.hintButton.classList.add("is-loading");
  $("strong", dom.hintButton).textContent = "Разбираю задачу…";
  dom.hintButtonHint.textContent = "это может занять несколько секунд";
  showHintLoading();

  try {
    const result = await postJSON(
      "/api/hint",
      { request_id: requestId, subject: state.subject, task },
      controller.signal,
    );
    if (sequence !== state.hintSequence || result.request_id !== requestId) return;
    renderHint(result);
    showToast(`Задача определена: ${result.topic}. Проверьте шаги решения.`, "info", 5200);
  } catch (error) {
    if (sequence === state.hintSequence && error.name !== "AbortError") {
      showHintError(error);
      showToast(error.message, "error", 6500);
    }
  } finally {
    if (sequence === state.hintSequence) {
      state.hintController = null;
      restoreHintButton();
    }
  }
}


function resetFreeTask() {
  dom.freeToolsDialog.close();
  cancelHint({ clear: true });
  dom.taskInput.value = "";
  updateTaskCounter();
  updateHintButton();
  clearFreeWriting();
  openBoardDialog(dom.taskDialog, dom.taskInput);
  showToast("Новая задача. Опишите условие.");
}


function fillTaskExample() {
  dom.taskInput.value = SUBJECTS[state.subject].example;
  cancelHint({ clear: true });
  updateTaskCounter();
  updateHintButton();
  dom.taskInput.focus();
}


function updateFreeStatus(mode, text) {
  dom.freeStatus.className = "free-status";
  if (mode) dom.freeStatus.classList.add(`is-${mode}`);
  dom.freeStatusText.textContent = text;
}


dom.writeCanvas.addEventListener("pointerdown", beginStroke);
dom.writeCanvas.addEventListener("pointermove", extendStroke);
dom.writeCanvas.addEventListener("pointerup", endStroke);
dom.writeCanvas.addEventListener("pointercancel", endStroke);
dom.writeCanvas.addEventListener("lostpointercapture", endStroke);
dom.writeEraserButton.addEventListener("click", () => {
  toggleEraser(dom.writeCanvas, dom.writeEraserButton);
  updatePenState();
});
dom.undoButton.addEventListener("click", undoStroke);
dom.clearButton.addEventListener("click", () => clearWriting(true));
dom.recognizeButton.addEventListener("click", recognizeWriting);

dom.freeCanvas.addEventListener("pointerdown", beginFreeStroke);
dom.freeCanvas.addEventListener("pointermove", extendFreeStroke);
dom.freeCanvas.addEventListener("pointerup", endFreeStroke);
dom.freeCanvas.addEventListener("pointercancel", endFreeStroke);
dom.freeCanvas.addEventListener("lostpointercapture", endFreeStroke);
dom.freeEraserButton.addEventListener("click", () => toggleEraser(dom.freeCanvas, dom.freeEraserButton));
dom.freeUndoButton.addEventListener("click", undoFreeStroke);
dom.freeClearButton.addEventListener("click", clearFreeWriting);

dom.subjectMenu.addEventListener("click", (event) => {
  const button = event.target.closest("[data-subject]");
  if (button) selectSubject(button.dataset.subject);
});

dom.taskInput.addEventListener("input", () => {
  updateTaskCounter();
  updateHintButton();
  if (state.hintLoading || !dom.hintResult.hidden) cancelHint({ clear: true });
});

dom.taskExampleButton.addEventListener("click", fillTaskExample);
dom.freeResetButton.addEventListener("click", resetFreeTask);
dom.hintButton.addEventListener("click", requestHint);
dom.hintTaskButton.addEventListener("click", () => {
  dom.hintDialog.close();
  openBoardDialog(dom.taskDialog, dom.taskInput);
});

dom.freeSubjectButton.addEventListener("click", () => {
  openBoardDialog(dom.subjectDialog);
});
dom.freeTaskButton.addEventListener("click", () => {
  openBoardDialog(dom.taskDialog, dom.taskInput);
});
dom.freeHintButton.addEventListener("click", () => {
  if (!dom.hintButton.hidden && !state.hintData && !state.hintLoading) requestHint();
  else openBoardDialog(dom.hintDialog);
});
dom.freeToolsButton.addEventListener("click", () => {
  openBoardDialog(dom.freeToolsDialog);
});

for (const dialog of [dom.subjectDialog, dom.taskDialog, dom.hintDialog, dom.freeToolsDialog]) {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

dom.freeModeButton.addEventListener("click", () => {
  if (dom.presentation.dataset.screen === "free") {
    showScreen("input");
    setProgress(state.hasInk ? 2 : 1);
    return;
  }
  showScreen("free");
});

dom.templateList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-template]");
  if (button) applyTemplate(button.dataset.template);
});

dom.formulaInput.addEventListener("input", () => {
  updateSourceBadge("manual");
  const template = inferTemplate(dom.formulaInput.value);
  if (template) {
    selectTemplateVisual(template);
    updateParameterCards(TEMPLATES[template].parameters);
  } else {
    $$(".template-card", dom.templateList).forEach((button) => button.classList.remove("is-selected"));
    updateParameterCards(["a", "b", "c"].filter((name) => new RegExp(`\\b${name}\\b`).test(dom.formulaInput.value)));
  }
  state.formulaRevision += 1;
  invalidateConfirmation({ advance: false });
  updateEquationLabels();
  setProgress(2);
});

dom.confirmButton.addEventListener("click", () => requestPlot({ isConfirmation: true }));

for (const input of Object.values(coefficientInputs)) {
  input.addEventListener("input", () => {
    updateCoefficientUI();
    schedulePlot();
  });
}

dom.resetCoefficients.addEventListener("click", () => {
  resetCoefficientValues();
  schedulePlot();
});

dom.graphCanvas.addEventListener("pointermove", graphPointerMove);
dom.graphCanvas.addEventListener("pointerleave", hideGraphTooltip);
dom.backButton.addEventListener("click", () => {
  showScreen("input");
  setProgress(1);
  window.setTimeout(() => dom.formulaInput.focus(), 120);
});
dom.newSessionButton.addEventListener("click", resetSession);
dom.toastClose.addEventListener("click", () => dom.toast.classList.remove("is-visible"));

dom.helpButton.addEventListener("click", () => {
  if (typeof dom.helpDialog.showModal === "function") dom.helpDialog.showModal();
});

dom.fullscreenButton.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    showToast("Полноэкранный режим недоступен в этом браузере.", "error");
  }
});

document.addEventListener("fullscreenchange", () => {
  dom.fullscreenButton.setAttribute("aria-label", document.fullscreenElement ? "Выйти из полноэкранного режима" : "Открыть на весь экран");
});

document.addEventListener("keydown", (event) => {
  const modifier = event.ctrlKey || event.metaKey;
  const screen = dom.presentation.dataset.screen;
  const editingText = document.activeElement instanceof HTMLElement
    && document.activeElement.matches("input, textarea");
  if (modifier && event.key.toLowerCase() === "z" && !editingText) {
    event.preventDefault();
    if (screen === "free") undoFreeStroke();
    else if (screen === "input") undoStroke();
  }
  if (modifier && event.key === "Enter" && !document.querySelector("dialog[open]")) {
    event.preventDefault();
    if (screen === "free") requestHint();
    else requestPlot({ isConfirmation: true });
  }
});

const resizeObserver = new ResizeObserver(resizeGraphCanvas);
resizeObserver.observe(dom.graphWrap);
const freeResizeObserver = new ResizeObserver(resizeFreeCanvas);
freeResizeObserver.observe(dom.freeCanvas);

renderWriting();
resizeFreeCanvas();
dom.taskInput.placeholder = SUBJECTS.physics.placeholder;
updateTaskCounter();
updateHintButton();
resetHintPanel();
updateCoefficientUI();
updateParameterCards(TEMPLATES.linear.parameters);
setProgress(1);
showScreen("input");
resizeGraphCanvas();
checkSystem();
