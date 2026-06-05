# Leaky Integrate-and-Fire Neuron

An interactive simulation of the leaky integrate-and-fire (LIF) neuron model built from scratch using Vite and the Canvas API. The membrane potential is computed in real time and rendered as a live voltage trace — the standard visualisation used in computational neuroscience.

## What is a Leaky Integrate-and-Fire Neuron?

The leaky integrate-and-fire model, introduced by Louis Lapicque in 1907, is the most widely used simplified model of a biological neuron. It captures two essential properties of neural dynamics:

1. **Integration** — the neuron accumulates charge from synaptic inputs over time
2. **Leakage** — the membrane passively loses charge back to resting potential due to ion channel conductance

The membrane potential V evolves according to:

**τ · dV/dt = −V + I**

Where τ is the membrane time constant (leak rate), I is the input current, and V is the membrane voltage. When V crosses a threshold θ, the neuron emits a spike and resets to resting potential V = 0. A refractory period follows during which the neuron cannot fire again.

This model reduces the full Hodgkin-Huxley equations (a system of four coupled differential equations) to a single linear ODE, while preserving the core input-output relationship of real neurons.

## Features

- Live membrane potential trace rendered on HTML5 Canvas
- Teal dashed threshold line θ shows exactly when the neuron fires
- Pastel lavender spike markers indicate each firing event
- Refractory period implemented — neuron cannot fire immediately after a spike
- Interactive sliders for input current I, leak rate τ, and threshold θ
- Live stats: current voltage, total spike count, and firing rate in Hz
- Pause and resume simulation at any time

## Install

```bash
git clone https://github.com/ruedaniels/lif-neuron.git
cd lif-neuron
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

![Leaky Integrate-and-Fire Neuron](public/screenshots/demo.png)

## How to Use

- **Input current I** — increase to make the neuron fire faster; decrease to slow or stop firing
- **Leak rate τ** — higher values cause the membrane to hold charge longer, lowering the firing rate
- **Threshold θ** — raise to require more charge before a spike; lower to make the neuron fire more easily
- **Pause** — freeze the simulation to inspect the voltage trace
- **Reset** — clear all history and restart from resting potential

## How It Works

On each simulation timestep (dt = 0.5ms), the membrane voltage updates as:

dV = (I - V / τ) × dt
V  = V + dV
if V >= θ:
emit spike
V = 0
enter refractory period (20 steps)

The voltage history is stored in a rolling buffer of 600 samples and rendered as a continuous pink trace. Each spike event is recorded and displayed as a lavender dot above the plot and a vertical marker line.

## Firing Rate

The theoretical steady-state firing rate of a LIF neuron is:

**r = 1 / (τ · ln(I / (I − θ)))**

Increasing I or decreasing θ raises the firing rate. Increasing τ slows the rate by making the membrane integrate more slowly. The simulator displays the empirical firing rate in Hz computed from the running spike count.

## Simplifications

- Discrete Euler integration rather than exact analytical solution
- No synaptic noise or stochastic input — current I is constant
- Fixed refractory period rather than voltage-dependent recovery
- Membrane voltage normalised to arbitrary units rather than biological millivolts (−70mV resting, +40mV peak)
- Single compartment model — no dendritic morphology

## Known Limitations

- Euler integration introduces small numerical error at large dt
- Does not reproduce adaptation, bursting, or resonance firing patterns — use the Izhikevich model for those
- No inhibitory input or network connectivity

## Tech Stack

- Vite
- Vanilla JavaScript
- HTML5 Canvas API

## References

- Lapicque, L. (1907). Recherches quantitatives sur l'excitation électrique des nerfs traitée comme une polarisation. *Journal de Physiologie et de Pathologie Générale*, 9, 620–635.
- Dayan, P., & Abbott, L.F. (2001). *Theoretical Neuroscience: Computational and Mathematical Modeling of Neural Systems*. MIT Press.
- Gerstner, W., & Kistler, W.M. (2002). *Spiking Neuron Models*. Cambridge University Press.