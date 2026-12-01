"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const TEMPLATES = {
  square: { formula: "a*x**2+c", parameters: ["a", "c"], values: { a: 4, b: 0, c: 4 } },
  cosine: { formula: "a*cos(x)+c", parameters: ["a", "c"], values: { a: 2, b: 0, c: 1 } },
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
  swapPanels: $("#swapPanels"),
  formulaPreview: $("#formulaPreview"),
  formulaError: $("#formulaError"),
  originalLegend: $("#originalLegend"),
  graphNotes: $("#graphNotes"),
  notesInput: $("#notesInput"),
  insertFormula: $("#insertFormula"),
  freePenButton: $("#freePenButton"),
  freeFrameButton: $("#freeFrameButton"),
  freeHandButton: $("#freeHandButton"),
  freeZoomOut: $("#freeZoomOut"),
  freeZoomIn: $("#freeZoomIn"),
  freeZoomReset: $("#freeZoomReset"),
  freeZoomFit: $("#freeZoomFit"),
  freeSelection: $("#freeSelection"),
  freeSelectionStatus: $("#freeSelectionStatus"),
  freeGraphs: $("#freeGraphs"),
  freePlotCanvas: $("#freePlotCanvas"),
  freeGraphPicker: $("#freeGraphPicker"),
  freeGraphTemplate: $("#freeGraphTemplate"),
  freeQuickUndo: $("#freeQuickUndo"),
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
  hintStepsSection: $("#hintStepsSection"),
  hintSteps: $("#hintSteps"),
  hintFormulaSection: $("#hintFormulaSection"),
  hintFormula: $("#hintFormula"),
  hintGraphButton: $("#hintGraphButton"),
  hintAnswerSection: $("#hintAnswerSection"),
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
  progress: [$("#progressCompose"), $("#progressConfirm"), $("#progressExplore")],
};

const coefficientInputs = {
  a: $("#coefficientA"),
  b: $("#coefficientB"),
  c: $("#coefficientC"),
  d: $("#coefficientD"),
};

const coefficientOutputs = {
  a: $("#valueA"),
  b: $("#valueB"),
  c: $("#valueC"),
  d: $("#valueD"),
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
  freeTool: "pen",
  freeCamera: { x: 0, y: 0, zoom: 1 },
  freePan: null,
  freeSpace: false,
  freeTouches: new Map(),
  freePinch: null,
  freeSelectionDrag: null,
  freeSelectionRegion: null,
  freeSelectionRequest: null,
  freeGraphs: [],
  activeFreeGraph: null,
  freeGraphDrag: null,
  toastTimer: null,
  plotTimer: null,
};

const ERASER_RADIUS = 13;
const PEN_COLOR = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
const writeContext = dom.writeCanvas.getContext("2d", { willReadFrequently: true });
const graphContext = dom.graphCanvas.getContext("2d");
const freeContext = dom.freeCanvas.getContext("2d", { willReadFrequently: true });
const freePlotContext = dom.freePlotCanvas.getContext("2d");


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
  return value.trim()
    .replaceAll("−", "-")
    .replaceAll("–", "-")
    .replaceAll("×", "*")
    .replaceAll("·", "*")
    .replaceAll("⋅", "*")
    .replaceAll("÷", "/")
    .replaceAll("²", "**2")
    .replaceAll("³", "**3")
    .replaceAll("⁴", "**4")
    .replaceAll("^", "**")
    .replace(/\s+/g, "")
    .replace(/^(?:[yу]|[a-zа-яё]\([xх]\))=/iu, "");
}


function prettyFormula(formula) {
  return formula
    .replace(/\*\*([234])(?![\d.])/g, (_, exponent) => ({ 2: "²", 3: "³", 4: "⁴" })[exponent])
    .replaceAll("**", "^")
    .replace(/(\d)\*(?=x|cos\()/g, "$1")
    .replaceAll("*", "·")
    .replaceAll("-", "−");
}


function equationWithValues() {
  const formula = normalizeClientFormula(dom.formulaInput.value);
  const values = coefficients();
  const { a, b, c } = values;
  const n = formatNumber;
  if (formula === TEMPLATES.square.formula || formula === TEMPLATES.cosine.formula) {
    const term = formula === TEMPLATES.square.formula ? "x²" : "cos(x)";
    const offset = c ? ` ${c < 0 ? "−" : "+"} ${n(Math.abs(c))}` : "";
    return `y = ${n(a)}${term}${offset}`;
  }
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
  for (const [name, value] of Object.entries(values)) {
    display = display.replace(new RegExp(`\\b${name}\\b`, "g"), `(${n(value)})`);
  }
  return `y = ${display}`;
}


function updateEquationLabels() {
  const equation = equationWithValues();
  if (state.confirmed) dom.equationChip.textContent = equation;
  dom.graphFormulaLabel.textContent = equation;
  dom.originalLegend.hidden = !state.originalEquation || state.originalEquation === equation;
  dom.originalLegend.textContent = state.originalEquation ? `┄ Было: ${state.originalEquation}` : "";
}

function updateFormulaPreview() {
  const formula = normalizeClientFormula(dom.formulaInput.value);
  dom.formulaPreview.textContent = state.confirmed && state.originalEquation
    ? state.originalEquation : formula ? equationWithValues() : "—";
  dom.formulaField.classList.toggle("is-empty", !formula);
  dom.confirmButton.disabled = !formula;
}

function setProgress(step) {
  const visibleStep = step;
  dom.progress.forEach((item, index) => {
    item.classList.toggle("is-active", index === visibleStep - 1);
    item.classList.toggle("is-complete", index < visibleStep - 1);
  });
}


function showScreen(screen) {
  const target = screen === "free" ? "free" : "input";
  const showInput = target === "input";
  const showFree = target === "free";
  if (!showFree) {
    finishFreeGraphDrag();
    stopFreeNavigation();
  }
  dom.presentation.dataset.screen = target;
  dom.inputScreen.toggleAttribute("inert", !showInput);
  dom.freeScreen.toggleAttribute("inert", !showFree);
  dom.inputScreen.setAttribute("aria-hidden", String(!showInput));
  dom.freeScreen.setAttribute("aria-hidden", String(!showFree));
  dom.modeProgress.classList.toggle("is-hidden", showFree);
  dom.modeProgress.setAttribute("aria-hidden", String(showFree));
  dom.freeModeButton.classList.toggle("is-active", showFree);
  dom.freeModeButton.setAttribute("aria-pressed", String(showFree));
  $("span", dom.freeModeButton).textContent = showFree ? "К формуле" : "Свободная доска";
  dom.freeModeButton.setAttribute(
    "aria-label",
    showFree ? "Вернуться к формуле" : "Открыть свободный режим с подсказками",
  );
  window.requestAnimationFrame(resizeGraphCanvas);
}


function showToast(message, type = "info", duration = 4200) {
  clearTimeout(state.toastTimer);
  dom.toastText.textContent = message;
  dom.toast.classList.toggle("is-error", type === "error");
  dom.toast.classList.add("is-visible");
  state.toastTimer = window.setTimeout(() => dom.toast.classList.remove("is-visible"), duration);
}


function setGraphEmpty(title = "График появится здесь", copy = "Напишите формулу, проверьте распознавание и подтвердите её.") {
  $("strong", dom.graphEmpty).textContent = title;
  $("small", dom.graphEmpty).textContent = copy;
  dom.graphEmpty.classList.remove("is-hidden");
}


function clearGraph(message = true) {
  state.points = [];
  state.graphResponse = null;
  state.originalPoints = null;
  state.originalEquation = null;
  dom.equationChip.textContent = "y = …";
  dom.graphScreen.classList.remove("is-stale");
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
  $("span", dom.confirmButton).textContent = "Подтвердить и построить";
  dom.inputScreen.classList.toggle("is-confirmed", confirmed);
  dom.graphNotes.hidden = !confirmed;
  dom.backButton.hidden = !confirmed;
  dom.newSessionButton.hidden = !confirmed;
  $("#formulaTitle").textContent = confirmed ? "✓ Формула подтверждена" : "Проверка формулы";
}


function invalidateConfirmation({ clear = true, advance = true } = {}) {
  if (advance) state.formulaRevision += 1;
  if (state.plotController) state.plotController.abort();
  clearTimeout(state.plotTimer);
  setConfirmed(false);
  dom.formulaError.hidden = true;
  if (clear && state.graphResponse) {
    dom.graphScreen.classList.add("is-stale");
    setGraphEmpty("График неактуален", "Проверьте формулу и подтвердите её снова.");
  } else if (clear) clearGraph();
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
  dom.inputScreen.classList.toggle("has-ocr", source === "ocr");
  dom.candidateBadge.classList.toggle("is-ocr", source === "ocr");
  dom.candidateBadge.textContent = {
    ocr: "Распознано", manual: "Исправлено", task: "Из условия", template: "Шаблон",
  }[source];
}


function resetCoefficientValues(values = state.originalCoefficients || { a: 1, b: 0, c: 0 }) {
  for (const [name, input] of Object.entries(coefficientInputs)) input.value = values[name] ?? 0;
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


function startCanvasStroke(canvas, event, activeStrokes, strokes, hasInk, readPoint = canvasPoint, eraserScale) {
  if (event.button !== 0 || activeStrokes.has(event.pointerId)) return;
  const isErasing = canvas.classList.contains("is-erasing");
  if (isErasing && !hasInk) return;
  event.preventDefault();
  canvas.setPointerCapture(event.pointerId);
  const stroke = { points: [readPoint(canvas, event)] };
  if (isErasing) {
    stroke.eraserScale = eraserScale ?? {
      x: canvas.width / canvas.clientWidth,
      y: canvas.height / canvas.clientHeight,
    };
  }
  activeStrokes.set(event.pointerId, stroke);
  strokes.push(stroke);
  return stroke;
}


function appendCanvasStroke(canvas, event, activeStrokes, readPoint = canvasPoint) {
  const stroke = activeStrokes.get(event.pointerId);
  if (!stroke) return false;
  event.preventDefault();
  const samples = event.getCoalescedEvents?.();
  const pointCount = stroke.points.length;
  let last = stroke.points.at(-1);
  for (const sample of samples?.length ? samples : [event]) {
    const point = readPoint(canvas, sample);
    if (point.x === last.x && point.y === last.y) continue;
    stroke.points.push(point);
    last = point;
  }
  return stroke.points.length !== pointCount;
}


function finishCanvasStroke(canvas, event, activeStrokes, readPoint = canvasPoint) {
  const stroke = activeStrokes.get(event.pointerId);
  if (!stroke) return false;
  activeStrokes.delete(event.pointerId);
  if (event.type === "pointerup") {
    const last = stroke.points.at(-1);
    const end = readPoint(canvas, event);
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
  context.save();
  context.resetTransform();
  context.clearRect(0, 0, width, height);
  context.restore();
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = color;
  context.fillStyle = color;
  let penCount = 0;

  for (const { points, eraserScale, penScale = 1 } of strokes) {
    if (eraserScale) {
      paintErasure(context, points, eraserScale);
      continue;
    }
    penCount += 1;
    if (points.length === 1) {
      context.beginPath();
      context.arc(points[0].x, points[0].y, dotRadius * penScale, 0, Math.PI * 2);
      context.fill();
      continue;
    }
    for (let index = 1; index < points.length; index += 1) {
      const previous = points[index - 1];
      const current = points[index];
      context.beginPath();
      context.lineWidth = (lineWidth + current.pressure * pressureWidth) * penScale;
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
  const count = paintDrawing(writeContext, state.strokes, PEN_COLOR, 3.5, 4.5, 4);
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
    selectTemplateVisual(template);
    updateParameterCards(result.parameters || TEMPLATES[template]?.parameters || []);
    updateEquationLabels();
    updateFormulaPreview();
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
      $("strong", dom.recognizeButton).textContent = state.source === "ocr" ? "Распознать заново" : "Распознать";
      dom.inputScreen.classList.toggle("has-ocr", state.source === "ocr");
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
  resetCoefficientValues(template.values || { a: 1, b: 0, c: 0 });
  updateParameterCards(template.parameters);
  state.formulaRevision += 1;
  invalidateConfirmation({ advance: false });
  updateFormulaPreview();
  setProgress(2);
}


function updateFormulaInput(source) {
  state.ocrController?.abort();
  updateSourceBadge(source);
  const formula = dom.formulaInput.value;
  const template = inferTemplate(formula);
  selectTemplateVisual(template);
  updateParameterCards(TEMPLATES[template]?.parameters
    ?? Object.keys(coefficientInputs).filter((name) => new RegExp(`\\b${name}\\b`).test(formula)));
  invalidateConfirmation();
  updateFormulaPreview();
  updateEquationLabels();
  setProgress(2);
}


async function requestPlot({ isConfirmation = false, quiet = false } = {}) {
  let formula = dom.formulaInput.value.trim();
  if (!formula) {
    showToast("Введите формулу перед построением.", "error");
    return;
  }

  if (state.plotController) state.plotController.abort();
  state.plotController = new AbortController();
  const sequence = ++state.plotSequence;
  const revision = state.formulaRevision;
  const requestId = `plot-${Date.now()}-${sequence}`;
  const values = coefficients();
  const square = isConfirmation && normalizeClientFormula(formula).match(/^([+-]?)(?:(\d+(?:\.\d+)?)\*)?x\*\*2$/);
  if (square) {
    const a = Number(`${square[1]}${square[2] || 1}`);
    const { min, max, step } = coefficientInputs.a;
    if (a >= Number(min) && a <= Number(max) && Number.isInteger(a / Number(step))) {
      formula = "a*x**2";
      values.a = a;
    }
  }

  dom.confirmButton.disabled = true;
  $("span", dom.confirmButton).textContent = isConfirmation ? "Проверяю формулу…" : "Пересчитываю…";

  try {
    const result = await postJSON(
      "/api/plot",
      {
        request_id: requestId,
        formula,
        confirmed: true,
        coefficients: values,
      },
      state.plotController.signal,
    );
    if (sequence !== state.plotSequence || revision !== state.formulaRevision || result.request_id !== requestId) return;

    dom.formulaInput.value = result.formula;
    if (square && formula === "a*x**2") resetCoefficientValues(values);
    if (isConfirmation || !state.originalPoints) {
      state.originalPoints = result.points;
      state.originalCoefficients = coefficients();
      state.originalEquation = equationWithValues();
    }
    state.points = result.points;
    state.graphResponse = result;
    updateParameterCards(result.parameters || []);
    setConfirmed(true);
    dom.graphScreen.classList.remove("is-stale");
    dom.formulaError.hidden = true;
    dom.graphEmpty.classList.add("is-hidden");
    dom.pointStat.textContent = `${result.point_count} точка`;
    dom.gapStat.textContent = result.domain_gaps
      ? `Разрывов: ${result.domain_gaps}`
      : "Разрывов нет";
    updateEquationLabels();
    drawGraph();
    setProgress(3);
    if (!quiet) showToast(result.domain_gaps ? "График построен. Разрыв области определения показан пропуском." : "График построен.");
  } catch (error) {
    if (error.name !== "AbortError") {
      setConfirmed(false);
      dom.formulaError.textContent = error.message;
      dom.formulaError.hidden = false;
      dom.graphScreen.classList.toggle("is-stale", Boolean(state.graphResponse));
      setGraphEmpty(state.graphResponse ? "График неактуален" : "Формула требует исправления", "Проверьте запись и подтвердите её ещё раз.");
      showToast(error.message, "error", 5600);
      setProgress(2);
    }
  } finally {
    if (sequence === state.plotSequence) {
      updateFormulaPreview();
      $("span", dom.confirmButton).textContent = "Подтвердить и построить";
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

  graphContext.fillStyle = "#ffffff";
  graphContext.fillRect(0, 0, width, height);

  graphContext.save();
  graphContext.beginPath();
  graphContext.rect(plot.left, plot.top, plot.width, plot.height);
  graphContext.clip();

  for (let value = -10; value <= 10; value += 1) {
    const major = value % 5 === 0;
    graphContext.beginPath();
    graphContext.strokeStyle = major ? "#dbe3ed" : "#f1f4f8";
    graphContext.lineWidth = major ? 1 : 0.7;
    graphContext.moveTo(mapX(value), plot.top);
    graphContext.lineTo(mapX(value), plot.top + plot.height);
    graphContext.moveTo(plot.left, mapY(value));
    graphContext.lineTo(plot.left + plot.width, mapY(value));
    graphContext.stroke();
  }

  graphContext.strokeStyle = "#94a3b8";
  graphContext.lineWidth = 1.15;
  graphContext.beginPath();
  graphContext.moveTo(plot.left, mapY(0));
  graphContext.lineTo(plot.left + plot.width, mapY(0));
  graphContext.moveTo(mapX(0), plot.top);
  graphContext.lineTo(mapX(0), plot.top + plot.height);
  graphContext.stroke();

  function plotLine(points, color, dash = []) {
    graphContext.beginPath();
    graphContext.lineWidth = Math.max(2, width / 420);
    graphContext.strokeStyle = color;
    graphContext.setLineDash(dash);
    graphContext.lineCap = "round";
    graphContext.lineJoin = "round";
    let drawing = false;
    let previousY = null;
    for (const [x, y] of points) {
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
    graphContext.setLineDash([]);
  }

  if (state.points.length) {
    if (state.originalPoints && state.originalEquation !== equationWithValues()) {
      plotLine(state.originalPoints, "#94a3b8", [6, 5]);
    }
    plotLine(state.points, "#4855bd");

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

  graphContext.fillStyle = "#64748b";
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
  graphContext.fillStyle = "#64748b";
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
  dom.formulaInput.value = "";
  dom.notesInput.value = "";
  state.originalCoefficients = null;
  selectTemplateVisual("linear");
  updateSourceBadge("template");
  resetCoefficientValues();
  updateParameterCards(TEMPLATES.linear.parameters);
  setConfirmed(false);
  clearGraph();
  updateFormulaPreview();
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
  dom.freeCanvas.width = width;
  dom.freeCanvas.height = height;
  dom.freePlotCanvas.width = width;
  dom.freePlotCanvas.height = height;
  renderFreeViewport();
}


const freeStrokeBounds = new WeakMap();
const FREE_MIN_ZOOM = .05;
const FREE_MAX_ZOOM = 4;


function freeCanvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.clientWidth / rect.width,
    y: (event.clientY - rect.top) * canvas.clientHeight / rect.height,
  };
}


function freeWorldPoint({ x, y }) {
  const camera = state.freeCamera;
  return { x: (x - camera.x) / camera.zoom, y: (y - camera.y) / camera.zoom };
}


function freeInkPoint(canvas, event) {
  return {
    ...freeWorldPoint(freeCanvasPoint(canvas, event)),
    pressure: event.pointerType === "mouse" ? .5 : Math.max(.18, event.pressure || .5),
  };
}


function freeScreenRect({ x, y, width, height }) {
  const camera = state.freeCamera;
  return { x: x * camera.zoom + camera.x, y: y * camera.zoom + camera.y,
    width: width * camera.zoom, height: height * camera.zoom };
}


function freeInkBounds(stroke) {
  let bounds = freeStrokeBounds.get(stroke);
  if (!bounds) {
    const padding = stroke.eraserScale ? ERASER_RADIUS * stroke.eraserScale.x : 6 * (stroke.penScale ?? 1);
    bounds = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity, count: 0, padding };
    freeStrokeBounds.set(stroke, bounds);
  }
  for (; bounds.count < stroke.points.length; bounds.count += 1) {
    const { x, y } = stroke.points[bounds.count];
    bounds.left = Math.min(bounds.left, x);
    bounds.right = Math.max(bounds.right, x);
    bounds.top = Math.min(bounds.top, y);
    bounds.bottom = Math.max(bounds.bottom, y);
  }
  return bounds;
}


function paintFreeInk(context, { x, y, width, height }) {
  const strokes = state.freeStrokes.filter((stroke) => {
    const bounds = freeInkBounds(stroke);
    const { padding } = bounds;
    return bounds.right + padding >= x && bounds.bottom + padding >= y
      && bounds.left - padding <= x + width && bounds.top - padding <= y + height;
  });
  paintDrawing(context, strokes, PEN_COLOR, 2.6, 3.4, 3.4);
}


function drawFreeInk() {
  const canvas = dom.freeCanvas;
  const { clientWidth, clientHeight } = canvas;
  if (!clientWidth || !clientHeight) return;
  const { x, y, zoom } = state.freeCamera;
  const sx = canvas.width / clientWidth;
  const sy = canvas.height / clientHeight;
  freeContext.setTransform(sx * zoom, 0, 0, sy * zoom, sx * x, sy * y);
  const view = { ...freeWorldPoint({ x: 0, y: 0 }), width: clientWidth / zoom, height: clientHeight / zoom };
  paintFreeInk(freeContext, view);
  return view;
}


function renderFreeWriting(checkInk = true) {
  const view = drawFreeInk();
  const count = state.freeStrokes.reduce((total, stroke) => total + Number(!stroke.eraserScale), 0);
  const hasErasure = count !== state.freeStrokes.length;
  state.freeHasInk = count > 0;
  if (checkInk && hasErasure && view && state.freeStrokes.every((stroke) => {
    if (stroke.eraserScale) return true;
    const bounds = freeInkBounds(stroke);
    const { padding } = bounds;
    return bounds.left - padding >= view.x && bounds.top - padding >= view.y
      && bounds.right + padding <= view.x + view.width && bounds.bottom + padding <= view.y + view.height;
  })) {
    state.freeHasInk = hasVisibleInk(freeContext);
  }
  const hasActions = state.freeStrokes.length > 0;
  dom.freeCanvasPlaceholder.classList.toggle("is-hidden", state.freeHasInk || state.freeGraphs.length > 0);
  dom.freeUndoButton.disabled = !hasActions || state.freeActiveStrokes.size > 0;
  dom.freeQuickUndo.disabled = dom.freeUndoButton.disabled;
  dom.freeClearButton.disabled = !hasActions && !state.freeGraphs.length && !state.freeSelectionRequest;
  dom.freeStrokeCount.textContent = state.freeHasInk && hasErasure ? "Есть запись" : strokeLabel(state.freeHasInk ? count : 0);
}


function renderFreeViewport() {
  const camera = state.freeCamera;
  let grid = 24 * camera.zoom;
  while (grid < 14) grid *= 2;
  while (grid > 55) grid /= 2;
  dom.freeScreen.style.backgroundSize = `${grid}px ${grid}px`;
  dom.freeScreen.style.backgroundPosition = `${camera.x % grid}px ${camera.y % grid}px`;
  dom.freeZoomReset.textContent = `${Math.round(camera.zoom * 1000) / 10}%`;
  dom.freeZoomIn.disabled = camera.zoom >= FREE_MAX_ZOOM;
  dom.freeZoomOut.disabled = camera.zoom <= FREE_MIN_ZOOM;
  if (state.freeSelectionRegion) showFreeSelection(state.freeSelectionRegion);
  drawFreeInk();
  redrawFreeGraphs();
}


function zoomFreeBoard(zoom, point = freeViewportCenter()) {
  finishFreeGraphDrag();
  const world = freeWorldPoint(point);
  state.freeCamera = { zoom, x: point.x - world.x * zoom, y: point.y - world.y * zoom };
  renderFreeViewport();
}


function changeFreeZoom(factor, point) {
  const current = state.freeCamera.zoom;
  const zoom = Math.min(FREE_MAX_ZOOM, Math.max(Math.min(FREE_MIN_ZOOM, current), current * factor));
  zoomFreeBoard(zoom, point);
}


function freeViewportCenter() {
  return { x: dom.freeCanvas.clientWidth / 2, y: dom.freeCanvas.clientHeight / 2 };
}


function updateFreeNavigationCursor() {
  const panning = Boolean(state.freePan || state.freePinch);
  dom.freeCanvas.classList.toggle("is-panning", panning);
  dom.freeCanvas.classList.toggle("is-pannable", panning || state.freeSpace || state.freeTool === "hand");
}


function stopFreeNavigation() {
  state.freePan = null;
  state.freePinch = null;
  state.freeSpace = false;
  state.freeTouches.clear();
  updateFreeNavigationCursor();
}


function freePinchGeometry() {
  const [first, second] = state.freeTouches.values();
  return {
    center: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    distance: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y)),
  };
}


function beginFreePinch() {
  finishFreeGraphDrag();
  for (const id of state.freeTouches.keys()) {
    const stroke = state.freeActiveStrokes.get(id);
    if (!stroke) continue;
    state.freeActiveStrokes.delete(id);
    state.freeStrokes.splice(state.freeStrokes.indexOf(stroke), 1);
  }
  if (state.freeSelectionDrag) cancelFreeSelection();
  const { center, distance } = freePinchGeometry();
  state.freePinch = { world: freeWorldPoint(center), distance, zoom: state.freeCamera.zoom };
  state.freePan = null;
  updateFreeNavigationCursor();
  renderFreeWriting(false);
}


function beginFreeStroke(event) {
  const canvas = dom.freeCanvas;
  if (event.button === 0) canvas.focus({ preventScroll: true });
  const point = freeCanvasPoint(canvas, event);
  if (event.pointerType === "touch") {
    state.freeTouches.set(event.pointerId, point);
    canvas.setPointerCapture(event.pointerId);
    if (state.freeTouches.size >= 2) {
      if (!state.freePinch || state.freeTouches.size === 2) beginFreePinch();
      return;
    }
  }
  if ((event.button === 1 || (event.button === 0 && (state.freeTool === "hand" || state.freeSpace)))
      && !state.freePan && !state.freeGraphDrag && !state.freeActiveStrokes.size) {
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    state.freePan = { pointerId: event.pointerId, point, camera: { ...state.freeCamera } };
    updateFreeNavigationCursor();
    return;
  }
  if (state.freePan || state.freePinch) return;
  if (state.freeTool === "frame") {
    beginFreeSelection(event);
    return;
  }
  const scale = 1 / state.freeCamera.zoom;
  const stroke = startCanvasStroke(
    canvas, event, state.freeActiveStrokes, state.freeStrokes, state.freeHasInk, freeInkPoint, { x: scale, y: scale },
  );
  if (!stroke) return;
  if (!stroke.eraserScale) stroke.penScale = scale;
  renderFreeWriting(false);
}


function extendFreeStroke(event) {
  const { pointerId } = event;
  if (state.freeTouches.has(pointerId)) {
    state.freeTouches.set(pointerId, freeCanvasPoint(dom.freeCanvas, event));
    const pinch = state.freePinch;
    if (pinch) {
      if (state.freeTouches.size >= 2) {
        const { center, distance } = freePinchGeometry();
        const zoom = Math.min(FREE_MAX_ZOOM, Math.max(Math.min(FREE_MIN_ZOOM, pinch.zoom), pinch.zoom * distance / pinch.distance));
        state.freeCamera = { zoom, x: center.x - pinch.world.x * zoom, y: center.y - pinch.world.y * zoom };
        renderFreeViewport();
      }
      return;
    }
  }
  const pan = state.freePan;
  if (pan?.pointerId === pointerId) {
    const point = freeCanvasPoint(dom.freeCanvas, event);
    state.freeCamera = { ...pan.camera, x: pan.camera.x + point.x - pan.point.x, y: pan.camera.y + point.y - pan.point.y };
    renderFreeViewport();
    return;
  }
  const drag = state.freeSelectionDrag;
  if (drag?.pointerId === event.pointerId) {
    drag.end = freeSelectionPoint(event);
    showFreeSelection(freeSelectionRect(drag));
    return;
  }
  if (appendCanvasStroke(dom.freeCanvas, event, state.freeActiveStrokes, freeInkPoint)) drawFreeInk();
}


function endFreeStroke(event) {
  if (event.type === "lostpointercapture" && event.buttons) return;
  if (state.freeTouches.delete(event.pointerId) && state.freePinch) {
    if (!state.freeTouches.size) state.freePinch = null;
    else if (state.freeTouches.size >= 2) beginFreePinch();
    updateFreeNavigationCursor();
    return;
  }
  if (state.freePan?.pointerId === event.pointerId) {
    if (event.type === "pointerup") extendFreeStroke(event);
    state.freePan = null;
    updateFreeNavigationCursor();
    return;
  }
  const drag = state.freeSelectionDrag;
  if (drag?.pointerId === event.pointerId) {
    state.freeSelectionDrag = null;
    if (event.type === "pointerup") {
      drag.end = freeSelectionPoint(event);
      recognizeFreeSelection(freeSelectionRect(drag));
    } else {
      hideFreeSelection();
    }
    return;
  }
  if (!finishCanvasStroke(dom.freeCanvas, event, state.freeActiveStrokes, freeInkPoint)) return;
  renderFreeWriting();
}


function undoFreeStroke() {
  if (dom.freeUndoButton.disabled) return;
  state.freeStrokes.pop();
  renderFreeWriting();
}


function clearFreeWriting() {
  finishFreeGraphDrag();
  stopFreeNavigation();
  cancelFreeSelection();
  showFreeSelectionStatus();
  dom.freeGraphs.replaceChildren();
  dom.freeGraphPicker.replaceChildren();
  dom.freeGraphPicker.hidden = true;
  state.freeGraphs = [];
  state.activeFreeGraph = null;
  for (const pointerId of state.freeActiveStrokes.keys()) {
    if (dom.freeCanvas.hasPointerCapture(pointerId)) {
      dom.freeCanvas.releasePointerCapture(pointerId);
    }
  }
  state.freeStrokes = [];
  state.freeActiveStrokes.clear();
  state.freeCamera = { x: 0, y: 0, zoom: 1 };
  renderFreeWriting();
  renderFreeViewport();
}

function chooseFreeTool(tool) {
  state.freeTool = tool;
  dom.freeCanvas.classList.toggle("is-erasing", tool === "eraser");
  dom.freeCanvas.classList.toggle("is-selecting", tool === "frame");
  dom.freePenButton.setAttribute("aria-pressed", String(tool === "pen"));
  dom.freeEraserButton.setAttribute("aria-pressed", String(tool === "eraser"));
  dom.freeFrameButton.setAttribute("aria-pressed", String(tool === "frame"));
  dom.freeHandButton.setAttribute("aria-pressed", String(tool === "hand"));
  updateFreeNavigationCursor();
  if (!state.freeSelectionRequest) {
    showFreeSelectionStatus(tool === "frame" ? "Обведите рамкой одну формулу." : "");
  }
}


function showFreeSelectionStatus(message = "", error = false) {
  const status = dom.freeSelectionStatus;
  const text = $("span", status);
  if (text.textContent !== message) text.textContent = message;
  status.hidden = !message;
  status.classList.toggle("is-error", error);
}


function freeSelectionPoint(event) {
  const canvas = dom.freeCanvas;
  const { x, y } = freeCanvasPoint(canvas, event);
  return freeWorldPoint({
    x: Math.min(canvas.clientWidth, Math.max(0, x)),
    y: Math.min(canvas.clientHeight, Math.max(0, y)),
  });
}


function freeSelectionRect({ start, end }) {
  return {
    x: Math.min(start.x, end.x),
    y: Math.min(start.y, end.y),
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
  };
}


function showFreeSelection(rect) {
  state.freeSelectionRegion = rect;
  const outline = dom.freeSelection;
  const { x, y, width, height } = freeScreenRect(rect);
  outline.style.left = `${x}px`;
  outline.style.top = `${y}px`;
  outline.style.width = `${width}px`;
  outline.style.height = `${height}px`;
  outline.hidden = false;
}


function hideFreeSelection() {
  state.freeSelectionRegion = null;
  dom.freeSelection.hidden = true;
}


function cancelFreeSelection() {
  const drag = state.freeSelectionDrag;
  state.freeSelectionDrag = null;
  if (drag && dom.freeCanvas.hasPointerCapture(drag.pointerId)) {
    dom.freeCanvas.releasePointerCapture(drag.pointerId);
  }
  state.freeSelectionRequest?.abort();
  state.freeSelectionRequest = null;
  hideFreeSelection();
}


function beginFreeSelection(event) {
  if (event.button !== 0 || state.freeSelectionDrag || state.freeActiveStrokes.size) return;
  event.preventDefault();
  cancelFreeSelection();
  const start = freeSelectionPoint(event);
  state.freeSelectionDrag = { pointerId: event.pointerId, start, end: start };
  dom.freeCanvas.setPointerCapture(event.pointerId);
  showFreeSelection(freeSelectionRect(state.freeSelectionDrag));
  showFreeSelectionStatus();
}


function selectedInkImage(rect) {
  const canvas = document.createElement("canvas");
  const resolution = Math.min(3, 1600 / Math.max(rect.width, rect.height));
  const width = Math.ceil(rect.width * resolution);
  const height = Math.ceil(rect.height * resolution);
  canvas.width = width;
  canvas.height = height;
  const crop = canvas.getContext("2d", { willReadFrequently: true });
  crop.setTransform(resolution, 0, 0, resolution, -rect.x * resolution, -rect.y * resolution);
  paintFreeInk(crop, rect);
  const { data } = crop.getImageData(0, 0, width, height);
  let left = width, right = -1, top = height, bottom = -1;
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      if (data[(row * width + column) * 4 + 3] < 16) continue;
      left = Math.min(left, column);
      right = Math.max(right, column);
      top = Math.min(top, row);
      bottom = Math.max(bottom, row);
    }
  }
  if (right < left) return null;

  const inkWidth = right - left + 1;
  const inkHeight = bottom - top + 1;
  const scale = Math.min(1200 / Math.max(inkWidth, inkHeight), Math.max(1, 146 / inkHeight), 4);
  const snapshot = document.createElement("canvas");
  snapshot.width = Math.max(300, Math.ceil(inkWidth * scale) + 48);
  snapshot.height = Math.max(160, Math.ceil(inkHeight * scale) + 48);
  const context = snapshot.getContext("2d", { alpha: false });
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, snapshot.width, snapshot.height);
  context.drawImage(canvas, left, top, inkWidth, inkHeight,
    (snapshot.width - inkWidth * scale) / 2, (snapshot.height - inkHeight * scale) / 2,
    inkWidth * scale, inkHeight * scale);
  return snapshot.toDataURL("image/png").split(",")[1];
}


async function recognizeFreeSelection(rect) {
  chooseFreeTool("pen");
  if (rect.width * state.freeCamera.zoom < 12 || rect.height * state.freeCamera.zoom < 12) {
    hideFreeSelection();
    showFreeSelectionStatus("Формула не распознана. Выделите её целиком.", true);
    return;
  }
  showFreeSelection(rect);
  const image = selectedInkImage(rect);
  if (!image) {
    hideFreeSelection();
    showFreeSelectionStatus("Формула не распознана. В рамке нет записи.", true);
    return;
  }
  const request = new AbortController();
  state.freeSelectionRequest = request;
  dom.freeClearButton.disabled = false;
  showFreeSelectionStatus("Распознаём выделенную формулу…");

  try {
    const result = await postJSON("/api/recognize", {
      board_selection: true, image_base64: image,
    }, request.signal);
    if (state.freeSelectionRequest !== request) return;
    if (!Array.isArray(result.polynomial)) throw new Error("Сервер не вернул коэффициенты.");
    addFreeGraph(result.polynomial, rect);
    showFreeSelectionStatus();
  } catch (error) {
    if (state.freeSelectionRequest === request) {
      showFreeSelectionStatus(`Формула не распознана. ${error.message}`, true);
    }
  } finally {
    if (state.freeSelectionRequest === request) {
      state.freeSelectionRequest = null;
      hideFreeSelection();
      dom.freeClearButton.disabled = !state.freeStrokes.length && !state.freeGraphs.length;
    }
  }
}


const freeGraphNumber = new Intl.NumberFormat("ru", { maximumSignificantDigits: 7, useGrouping: false });

function freeGraphEquation(values) {
  const terms = [];
  for (const [index, value] of values.entries()) {
    if (!value) continue;
    const degree = values.length - 1 - index;
    const magnitude = Math.abs(value);
    const symbol = ["", "x", "x²", "x³"][degree];
    const number = degree && magnitude === 1 ? "" : freeGraphNumber.format(magnitude);
    const sign = value < 0 ? (terms.length ? " − " : "−") : (terms.length ? " + " : "");
    terms.push(sign + number + symbol);
  }
  return `y = ${terms.join("") || "0"}`;
}


function polynomialAt(values, x) {
  return values.reduce((sum, value) => sum * x + value, 0);
}


function drawFreeGraph(context, { x, y, width, height }, values, yStep, zoom) {
  const plot = { left: x + 36, right: x + width - 16, top: y + 12, bottom: y + height - 21 };
  const mapX = (x) => plot.left + (x + 4) * (plot.right - plot.left) / 8;
  const mapY = (y) => plot.top + (2 - y / yStep) * (plot.bottom - plot.top) / 4;
  const showLabels = width * zoom >= 150;
  const labelScale = Math.max(1, .82 / zoom);
  context.font = `${11 * labelScale}px Segoe UI, sans-serif`;
  context.fillStyle = "#475569";
  context.textAlign = "center";
  context.textBaseline = "top";
  for (let x = -4; x <= 4; x += 1) {
    context.strokeStyle = x === 0 ? "#64748b" : "#9aafcc80";
    context.lineWidth = x === 0 ? 1.25 : 1;
    context.beginPath();
    context.moveTo(mapX(x), plot.top);
    context.lineTo(mapX(x), plot.bottom);
    context.stroke();
    if (showLabels && x % 2 === 0) context.fillText(String(x), mapX(x), plot.bottom + 5 * labelScale);
  }
  context.textAlign = "right";
  context.textBaseline = "middle";
  for (let row = -2; row <= 2; row += 1) {
    const y = row * yStep;
    context.strokeStyle = row === 0 ? "#64748b" : "#9aafcc80";
    context.lineWidth = row === 0 ? 1.25 : 1;
    context.beginPath();
    context.moveTo(plot.left, mapY(y));
    context.lineTo(plot.right, mapY(y));
    context.stroke();
    if (showLabels) {
      const label = Math.abs(y) >= 10000 ? y.toExponential(0) : freeGraphNumber.format(y);
      context.fillText(label, plot.left - 5 * labelScale, mapY(y), 30 * labelScale);
    }
  }
  if (showLabels) {
    context.font = `italic ${14 * labelScale}px Georgia, serif`;
    context.textAlign = "left";
    context.fillText("y", mapX(0) + 7 * labelScale, plot.top + 10 * labelScale);
    context.fillText("x", plot.right + 3 * labelScale, mapY(0));
  }
  context.save();
  context.beginPath();
  context.rect(plot.left, plot.top, plot.right - plot.left, plot.bottom - plot.top);
  context.clip();
  context.beginPath();
  for (let sample = 0; sample <= 240; sample += 1) {
    const x = -4 + sample / 30;
    const y = Math.min(4 * yStep, Math.max(-4 * yStep, polynomialAt(values, x)));
    if (sample === 0) context.moveTo(mapX(x), mapY(y));
    else context.lineTo(mapX(x), mapY(y));
  }
  context.lineWidth = 2.75;
  context.strokeStyle = "#4855bd";
  context.stroke();
  context.restore();
}

function redrawFreeGraphs() {
  const canvas = dom.freePlotCanvas;
  const { clientWidth, clientHeight } = canvas;
  if (!clientWidth || !clientHeight) return;
  freePlotContext.setTransform(1, 0, 0, 1, 0, 0);
  freePlotContext.clearRect(0, 0, canvas.width, canvas.height);
  const { x, y, zoom } = state.freeCamera;
  const sx = canvas.width / clientWidth;
  const sy = canvas.height / clientHeight;
  freePlotContext.setTransform(sx * zoom, 0, 0, sy * zoom, sx * x, sy * y);
  const footer = dom.freeGraphPicker.hidden ? 52 : 92;
  const toolbar = $(".free-topbar", dom.freeScreen);
  const top = toolbar.offsetTop + toolbar.offsetHeight + 8;
  for (const { card, picker, plot, values, yStep } of state.freeGraphs) {
    if (!plot) continue;
    const view = freeScreenRect(plot);
    const visible = view.x + view.width >= 0 && view.x <= clientWidth && view.y + view.height >= 0 && view.y <= clientHeight;
    if (visible) drawFreeGraph(freePlotContext, plot, values, yStep, zoom);
    const active = card === state.activeFreeGraph;
    picker.setAttribute("aria-pressed", String(active));
    card.hidden = !visible || view.width < 110 || (clientWidth < 620 && !active);
    if (card.hidden) continue;
    card.style.maxHeight = `${Math.max(50, (clientHeight - footer - top) * .44)}px`;
    const below = view.y + view.height + 10;
    const above = view.y - card.offsetHeight - 10;
    const lastTop = Math.max(top, clientHeight - footer - card.offsetHeight);
    const preferredTop = below > lastTop && above >= top ? above : below;
    card.style.left = `${Math.max(10, Math.min(view.x, clientWidth - card.offsetWidth - 10))}px`;
    card.style.top = `${Math.max(top, Math.min(preferredTop, lastTop))}px`;
  }
}


function addFreeGraph(initial, rect) {
  const card = dom.freeGraphTemplate.content.firstElementChild.cloneNode(true);
  const move = $(".free-graph-move", card);
  const equation = $(".free-graph-equation", card);
  const reset = $(".free-graph-reset", card);
  const values = [...initial];
  const picker = document.createElement("button");
  picker.type = "button";
  picker.className = "board-button";
  picker.addEventListener("click", () => {
    state.activeFreeGraph = card;
    fitFreeBoard(graph.plot, 1.5);
  });
  const peak = Math.max(2, ...[-2, -1, 0, 1, 2].map((x) => Math.abs(polynomialAt(initial, x))));
  const unit = 10 ** Math.floor(Math.log10(peak / 2));
  const yStep = Math.ceil(peak / 2 / unit) * unit;
  const graph = { card, picker, rect, values, yStep };
  move.addEventListener("pointerdown", (event) => beginFreeGraphDrag(event, graph));
  move.addEventListener("keydown", (event) => {
    const direction = {
      ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
    }[event.key];
    if (!direction) return;
    event.preventDefault();
    const step = (event.shiftKey ? 40 : 12) / state.freeCamera.zoom;
    moveFreeGraph(graph, graph.plot.x + direction[0] * step, graph.plot.y + direction[1] * step);
  });
  const updateControls = () => {
    equation.textContent = freeGraphEquation(values);
    picker.textContent = equation.textContent;
    card.setAttribute("aria-label", `Коэффициенты графика ${equation.textContent}`);
    reset.disabled = values.every((value, index) => value === initial[index]);
  };
  const controls = initial.map((value, index) => {
    const name = "abcd"[index];
    const span = Math.max(10, Math.ceil(Math.abs(value) * 2));
    const label = document.createElement("label");
    const caption = document.createElement("span");
    const slider = document.createElement("input");
    label.className = "free-graph-coefficient";
    slider.type = "range";
    slider.min = -span;
    slider.max = span;
    slider.step = "any";
    slider.setAttribute("aria-label", `Коэффициент ${name}`);
    const sync = () => {
      slider.value = values[index];
      caption.textContent = `${name} = ${freeGraphNumber.format(values[index])}`;
    };
    slider.addEventListener("input", () => {
      values[index] = Number(Number(slider.value).toPrecision(7));
      sync();
      updateControls();
      redrawFreeGraphs();
    });
    label.append(caption, slider);
    $(".free-graph-sliders", card).append(label);
    sync();
    return sync;
  });
  reset.addEventListener("click", () => {
    values.splice(0, values.length, ...initial);
    controls.forEach((sync) => sync());
    updateControls();
    redrawFreeGraphs();
  });
  $(".free-graph-close", card).addEventListener("click", () => {
    state.freeGraphs = state.freeGraphs.filter((entry) => entry.card !== card);
    card.remove();
    picker.remove();
    if (state.activeFreeGraph === card) state.activeFreeGraph = state.freeGraphs.at(-1)?.card ?? null;
    layoutFreeGraphs();
    dom.freeCanvasPlaceholder.classList.toggle("is-hidden", state.freeHasInk || state.freeGraphs.length > 0);
    dom.freeClearButton.disabled = !state.freeStrokes.length && !state.freeGraphs.length && !state.freeSelectionRequest;
    dom.freeFrameButton.focus();
  });
  dom.freeGraphs.append(card);
  dom.freeGraphPicker.append(picker);
  state.activeFreeGraph = card;
  state.freeGraphs.push(graph);
  updateControls();
  dom.freeCanvasPlaceholder.classList.add("is-hidden");
  layoutFreeGraphs();
}


function moveFreeGraph(graph, x, y) {
  const { plot } = graph;
  if (plot.x === x && plot.y === y) return;
  plot.x = x;
  plot.y = y;
  redrawFreeGraphs();
}


function beginFreeGraphDrag(event, graph) {
  if (event.button !== 0 || state.freeGraphDrag) return;
  const handle = event.currentTarget;
  handle.setPointerCapture(event.pointerId);
  state.freeGraphDrag = {
    graph, handle, pointerId: event.pointerId,
    start: freeWorldPoint(freeCanvasPoint(dom.freeCanvas, event)), x: graph.plot.x, y: graph.plot.y,
  };
  graph.card.classList.add("is-moving");
}


function dragFreeGraph(event) {
  const drag = state.freeGraphDrag;
  if (drag?.pointerId !== event.pointerId) return;
  const point = freeWorldPoint(freeCanvasPoint(dom.freeCanvas, event));
  moveFreeGraph(drag.graph, drag.x + point.x - drag.start.x, drag.y + point.y - drag.start.y);
}


function finishFreeGraphDrag(event) {
  const drag = state.freeGraphDrag;
  if (!drag || (event && event.pointerId !== drag.pointerId)) return;
  if (event?.type === "pointerup") dragFreeGraph(event);
  state.freeGraphDrag = null;
  drag.graph.card.classList.remove("is-moving");
  if (drag.handle.hasPointerCapture(drag.pointerId)) drag.handle.releasePointerCapture(drag.pointerId);
}


function layoutFreeGraphs() {
  const width = dom.freeCanvas.clientWidth;
  const height = dom.freeCanvas.clientHeight;
  if (!width || !height) return;
  const toolbar = $(".free-topbar", dom.freeScreen);
  const tools = $(".free-pen-tools", dom.freeScreen);
  const top = toolbar.offsetTop + toolbar.offsetHeight + 8;
  dom.freeGraphPicker.hidden = !state.freeGraphs.length;
  const bottom = height - 90;
  const occupied = [{ x: tools.offsetLeft, y: tools.offsetTop, width: tools.offsetWidth, height: tools.offsetHeight }];
  for (const { plot, card } of state.freeGraphs) {
    if (!plot) continue;
    const view = freeScreenRect(plot);
    occupied.push({ ...view, height: view.height + 10 + card.offsetHeight });
  }
  const { zoom } = state.freeCamera;
  for (const graph of state.freeGraphs) {
    if (graph.plot) continue;
    const { card, rect } = graph;
    const source = freeScreenRect(rect);
    const gap = 10;
    const plotWidth = Math.min(width - 2 * gap, Math.max(290, Math.min(495, width * .36)));
    const plotHeight = Math.max(65, Math.min(300, height * .39, bottom - top - card.offsetHeight - 2 * gap));
    const controlsHeight = gap + card.offsetHeight;
    if (source.x + source.width < 0 || source.x > width || source.y + source.height < 0 || source.y > height) {
      graph.plot = { x: rect.x + rect.width + gap / zoom, y: rect.y, width: plotWidth / zoom, height: plotHeight / zoom };
      continue;
    }
    const options = [
      [source.x + source.width + gap, source.y], [source.x - plotWidth - gap, source.y],
      [source.x, source.y + source.height + gap], [source.x, source.y - plotHeight - controlsHeight - gap],
      [source.x, tools.offsetTop + tools.offsetHeight + gap],
    ];
    for (const area of occupied.slice(1)) {
      options.push([area.x + area.width + gap, source.y]);
      const below = area.y + area.height + gap;
      const available = bottom - below - controlsHeight - gap;
      if (available >= plotHeight * .75) {
        options.push([source.x + source.width + gap, below, Math.min(plotHeight, available)]);
      }
    }
    let best, bestScore = Infinity;
    for (const [candidateX, candidateY, height = plotHeight] of options) {
      const groupHeight = height + controlsHeight;
      const x = Math.max(gap, Math.min(candidateX, width - plotWidth - gap));
      const y = Math.max(top, Math.min(candidateY, bottom - groupHeight - gap));
      const overlap = (area) => (
        Math.max(0, Math.min(x + plotWidth, area.x + area.width) - Math.max(x, area.x))
        * Math.max(0, Math.min(y + groupHeight, area.y + area.height) - Math.max(y, area.y))
      );
      const dx = Math.max(0, x - source.x - source.width, source.x - x - plotWidth);
      const dy = Math.max(0, y - source.y - source.height, source.y - y - height);
      const score = dx + dy + (plotHeight - height) + 6 * overlap(source) / plotWidth
        + 4 * occupied.reduce((total, area) => total + overlap(area), 0) / plotWidth;
      if (score < bestScore) {
        best = { x, y, width: plotWidth, height: groupHeight, plotHeight: height };
        bestScore = score;
      }
    }
    graph.plot = { ...freeWorldPoint(best), width: plotWidth / zoom, height: best.plotHeight / zoom };
    occupied.push(best);
  }
  redrawFreeGraphs();
}


function fitFreeBoard(target, maxZoom = 1) {
  finishFreeGraphDrag();
  const canvas = dom.freeCanvas;
  const topbar = $(".free-topbar", dom.freeScreen);
  const left = Math.min(110, canvas.clientWidth * .25);
  const top = topbar.offsetTop + topbar.offsetHeight + 12;
  const footer = state.freeGraphs.length ? 205 : 60;
  const availableWidth = Math.max(30, canvas.clientWidth - left - 24);
  const availableHeight = Math.max(30, canvas.clientHeight - top - footer);
  if (!target) {
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const stroke of state.freeHasInk ? state.freeStrokes : []) {
      if (stroke.eraserScale) continue;
      const bounds = freeInkBounds(stroke);
      left = Math.min(left, bounds.left - bounds.padding);
      top = Math.min(top, bounds.top - bounds.padding);
      right = Math.max(right, bounds.right + bounds.padding);
      bottom = Math.max(bottom, bounds.bottom + bounds.padding);
    }
    for (const { plot } of state.freeGraphs) {
      if (!plot) continue;
      left = Math.min(left, plot.x);
      top = Math.min(top, plot.y);
      right = Math.max(right, plot.x + plot.width);
      bottom = Math.max(bottom, plot.y + plot.height);
    }
    if (!Number.isFinite(left)) {
      state.freeCamera = { x: 0, y: 0, zoom: 1 };
      renderFreeViewport();
      return;
    }
    target = { x: left, y: top, width: right - left, height: bottom - top };
  }
  const zoom = Math.min(maxZoom, availableWidth / Math.max(1, target.width), availableHeight / Math.max(1, target.height));
  state.freeCamera = {
    zoom, x: left + availableWidth / 2 - (target.x + target.width / 2) * zoom,
    y: top + availableHeight / 2 - (target.y + target.height / 2) * zoom,
  };
  renderFreeViewport();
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
  const hasTask = Boolean(dom.taskInput.value.trim());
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
  dom.hintGivenSection.hidden = result.latency_ms === null;
  dom.hintStepsSection.hidden = result.latency_ms === null;
  const showGraphFormula = result.graph_formula
    && (!result.formula || normalizeClientFormula(result.formula) === result.graph_formula);
  const formula = showGraphFormula ? `y = ${prettyFormula(result.graph_formula)}` : result.formula;
  dom.hintFormula.textContent = formula || "";
  dom.hintFormulaSection.hidden = !formula;
  dom.hintGraphButton.hidden = !result.graph_formula;
  dom.hintAnswer.textContent = result.answer || "";
  dom.hintAnswerSection.hidden = !result.answer;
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
  if (!task) {
    showToast("Введите условие задачи или функцию.", "error");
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
    const message = result.latency_ms === null
      ? "Функция найдена. Её можно перенести на доску формул."
      : `Задача определена: ${result.topic}. Проверьте шаги решения.`;
    showToast(message, "info", 5200);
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
document.addEventListener("pointermove", extendFreeStroke);
document.addEventListener("pointerup", endFreeStroke);
document.addEventListener("pointercancel", endFreeStroke);
document.addEventListener("pointermove", dragFreeGraph);
document.addEventListener("pointerup", finishFreeGraphDrag);
document.addEventListener("pointercancel", finishFreeGraphDrag);
window.addEventListener("blur", () => {
  finishFreeGraphDrag();
  stopFreeNavigation();
});
dom.freeCanvas.addEventListener("lostpointercapture", endFreeStroke);
dom.freeCanvas.addEventListener("wheel", (event) => {
  event.preventDefault();
  if (state.freePan || state.freePinch || state.freeGraphDrag || state.freeActiveStrokes.size) return;
  const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1);
  changeFreeZoom(Math.exp(-.002 * Math.max(-400, Math.min(400, delta))), freeCanvasPoint(dom.freeCanvas, event));
}, { passive: false });
dom.freeHandButton.addEventListener("click", () => {
  if (state.freeSelectionDrag) cancelFreeSelection();
  chooseFreeTool(state.freeTool === "hand" ? "pen" : "hand");
});
dom.freeZoomIn.addEventListener("click", () => changeFreeZoom(1.25));
dom.freeZoomOut.addEventListener("click", () => changeFreeZoom(.8));
dom.freeZoomReset.addEventListener("click", () => zoomFreeBoard(1));
dom.freeZoomFit.addEventListener("click", () => fitFreeBoard());
dom.freeEraserButton.addEventListener("click", () => {
  if (state.freeSelectionDrag) cancelFreeSelection();
  chooseFreeTool(state.freeTool === "eraser" ? "pen" : "eraser");
});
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
dom.hintGraphButton.addEventListener("click", () => {
  if (!state.hintData?.graph_formula) return;
  dom.formulaInput.value = state.hintData.graph_formula;
  updateFormulaInput("task");
  dom.hintDialog.close();
  showScreen("input");
  dom.formulaInput.focus();
});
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
    return;
  }
  showScreen("free");
});

dom.swapPanels.addEventListener("click", () => {
  const swapped = dom.inputScreen.classList.toggle("is-swapped");
  dom.swapPanels.setAttribute("aria-pressed", String(swapped));
});

dom.freePenButton.addEventListener("click", () => {
  if (state.freeSelectionDrag) cancelFreeSelection();
  chooseFreeTool("pen");
});
dom.freeFrameButton.addEventListener("click", () => {
  if (state.freeSelectionDrag) cancelFreeSelection();
  chooseFreeTool(state.freeTool === "frame" ? "pen" : "frame");
});
dom.freeSelectionStatus.querySelector("button").addEventListener("click", () => {
  showFreeSelectionStatus();
});
dom.freeQuickUndo.addEventListener("click", undoFreeStroke);

dom.templateList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-template]");
  if (button) applyTemplate(button.dataset.template);
});

dom.formulaInput.addEventListener("input", () => updateFormulaInput("manual"));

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
  invalidateConfirmation();
  setProgress(2);
  dom.formulaInput.focus();
});
dom.insertFormula.addEventListener("click", () => {
  const notes = dom.notesInput;
  notes.setRangeText(equationWithValues(), notes.selectionStart, notes.selectionEnd, "end");
  notes.focus();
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
  if (event.code === "Space" && !modifier && !event.altKey && screen === "free"
      && !document.querySelector("dialog[open]")
      && !event.target.closest("button, input, textarea, select, a, [contenteditable]")) {
    event.preventDefault();
    state.freeSpace = true;
    updateFreeNavigationCursor();
  }
  if (event.key === "Escape" && screen === "free" && !document.querySelector("dialog[open]")
      && (state.freeTool === "frame" || state.freeSelectionRequest)) {
    cancelFreeSelection();
    chooseFreeTool("pen");
  }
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

document.addEventListener("keyup", (event) => {
  if (event.code !== "Space" || !state.freeSpace) return;
  state.freeSpace = false;
  updateFreeNavigationCursor();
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
updateFormulaPreview();
setProgress(1);
showScreen("input");
resizeGraphCanvas();
checkSystem();
