"use client";

import { useEffect, useRef, useState } from "react";
import * as tf from "@tensorflow/tfjs";
import { Pause, Play, RotateCcw, Square, Download } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { downloadText } from "@/components/common/download";

interface LossPoint {
  epoch: number;
  loss: number;
  accuracy: number;
}

function xorDataset() {
  return {
    x: [[0, 0], [0, 1], [1, 0], [1, 1]],
    y: [[0], [1], [1], [0]],
  };
}

export function NeuralTrainingStudio() {
  const [hidden, setHidden] = useState(8);
  const [learningRate, setLearningRate] = useState(0.05);
  const [epochs, setEpochs] = useState(100);
  const [batchSize, setBatchSize] = useState(4);
  const [seed, setSeed] = useState(4742);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [loss, setLoss] = useState<LossPoint[]>([]);
  const [predictions, setPredictions] = useState<number[]>([]);
  const stopRef = useRef(false);
  const pauseRef = useRef(false);
  const modelRef = useRef<tf.Sequential | null>(null);

  useEffect(() => {
    pauseRef.current = paused;
  }, [paused]);

  function reset() {
    stopRef.current = true;
    pauseRef.current = false;
    setPaused(false);
    setRunning(false);
    setLoss([]);
    setPredictions([]);
    setModelReady(false);
    modelRef.current?.dispose();
    modelRef.current = null;
  }

  async function waitIfPaused() {
    while (pauseRef.current && !stopRef.current) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  async function train() {
    reset();
    stopRef.current = false;
    setRunning(true);
    tf.setBackend("cpu");
    await tf.ready();
    const tfUtil = tf.util as typeof tf.util & { seedrandom?: (value: number) => void };
    tfUtil.seedrandom?.(seed);
    const data = xorDataset();
    const xs = tf.tensor2d(data.x);
    const ys = tf.tensor2d(data.y);
    const model = tf.sequential();
    model.add(tf.layers.dense({ inputShape: [2], units: hidden, activation: "tanh" }));
    model.add(tf.layers.dense({ units: 1, activation: "sigmoid" }));
    model.compile({ optimizer: tf.train.adam(learningRate), loss: "binaryCrossentropy", metrics: ["accuracy"] });
    modelRef.current = model;
    setModelReady(true);
    const points: LossPoint[] = [];

    for (let epoch = 1; epoch <= epochs && !stopRef.current; epoch++) {
      await waitIfPaused();
      if (stopRef.current) break;
      const history = await model.fit(xs, ys, { epochs: 1, batchSize, shuffle: true, verbose: 0 });
      const trainLoss = history.history.loss.at(-1);
      const trainAccuracy = history.history.acc?.at(-1) ?? history.history.accuracy?.at(-1);
      if (typeof trainLoss === "number") {
        points.push({ epoch, loss: trainLoss, accuracy: typeof trainAccuracy === "number" ? trainAccuracy : 0 });
        setLoss([...points]);
      }
      await tf.nextFrame();
    }

    if (!stopRef.current) {
      const output = model.predict(xs) as tf.Tensor;
      setPredictions(Array.from(await output.data()));
      output.dispose();
    }
    xs.dispose();
    ys.dispose();
    setRunning(false);
  }

  function exportModel() {
    const model = modelRef.current;
    if (!model) return;
    void model.save(tf.io.withSaveHandler(async (artifacts) => {
      downloadText("secureai-neural-network.json", JSON.stringify(artifacts, null, 2), "application/json");
      return { modelArtifactsInfo: { dateSaved: new Date(), modelTopologyType: "JSON", modelTopologyBytes: 0, weightSpecsBytes: 0, weightDataBytes: 0 } };
    }));
  }

  return (
    <>
      <PageHeader href="/studio/training" description="Actual TensorFlow.js training on the synthetic XOR dataset. This is not LLM or production-scale training." />
      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card>
          <CardHeader><CardTitle className="text-base">Network configuration</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              ["hidden", "Hidden neurons", hidden, 2, 64, setHidden],
              ["learning-rate", "Learning rate", learningRate, 0.001, 1, setLearningRate],
              ["epochs", "Epochs", epochs, 10, 500, setEpochs],
              ["batch", "Batch size", batchSize, 1, 4, setBatchSize],
              ["seed", "Random seed", seed, 1, 99999, setSeed],
            ].map(([id, label, value, min, max, setter]) => (
              <div key={String(id)} className="space-y-1">
                <Label htmlFor={String(id)}>{String(label)}</Label>
                <input id={String(id)} type="number" min={Number(min)} max={Number(max)} step={String(id) === "learning-rate" ? "0.001" : "1"} value={Number(value)} onChange={(event) => (setter as (value: number) => void)(Number(event.target.value))} className="h-9 w-full rounded-md border px-3 text-sm" />
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void train()} disabled={running}><Play aria-hidden /> Train</Button>
              <Button variant="outline" onClick={() => setPaused((current) => !current)} disabled={!running}>{paused ? <Play aria-hidden /> : <Pause aria-hidden />} {paused ? "Resume" : "Pause"}</Button>
              <Button variant="outline" onClick={() => { stopRef.current = true; setRunning(false); }} disabled={!running}><Square aria-hidden /> Stop</Button>
              <Button variant="outline" onClick={reset}><RotateCcw aria-hidden /> Reset</Button>
              <Button variant="outline" onClick={exportModel} disabled={!modelReady}><Download aria-hidden /> Export model</Button>
            </div>
          </CardContent>
        </Card>
        <div className="space-y-4">
          <Card><CardHeader><CardTitle className="text-base">Training loss</CardTitle></CardHeader><CardContent>{loss.length ? <div className="space-y-1">{loss.slice(-12).map((point) => <div key={point.epoch} className="grid grid-cols-[50px_1fr_70px] items-center gap-2 text-xs"><span>Epoch {point.epoch}</span><div className="h-2 rounded bg-muted"><div className="h-full rounded bg-brand" style={{ width: `${Math.max(2, Math.min(100, 100 * (1 - point.loss)))}%` }} /></div><span>{point.loss.toFixed(4)}</span></div>)}</div> : <p className="text-sm text-muted-foreground">Training has not started.</p>}</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-base">XOR predictions</CardTitle></CardHeader><CardContent><div className="grid grid-cols-2 gap-2">{[[0, 0], [0, 1], [1, 0], [1, 1]].map((point, index) => <div key={point.join("-")} className="rounded-md border p-3 text-sm"><span className="font-mono">[{point.join(", ") }] → </span><strong>{predictions[index] === undefined ? "—" : predictions[index].toFixed(3)}</strong></div>)}</div><p className="mt-3 text-xs text-muted-foreground">Expected classes: 0, 1, 1, 0.</p></CardContent></Card>
        </div>
      </div>
    </>
  );
}
