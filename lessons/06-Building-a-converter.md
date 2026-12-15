# Building a DC-DC Step Down Converter

let's build a DC-DC step down converter, step by step. We'll start simply, with a voltage source connected to a load resistor.

>[!NOTE]
> The notation for output voltage, Vo and Vout are used interchangeably in these materials.

![Building a DC-DC Step Down Converter](https://youtu.be/McpbTGCGDYs)
Link: https://youtu.be/McpbTGCGDYs

**Problems with ripple voltage**

A ripple in the output voltage of a converter can cause many problems, logic errors in a micro controller, or fluctuations in torque in a motor. For phone chargers, there are optimal charging voltages and ripple voltage will result in the voltage being delivered to the phone to be consistently suboptimal.

Play around with the parameters of the converter we've assembled so far below. Try to minimize ripple voltage as a percentage of output voltage whilst maintain a 12 V output. Which parameters do you need to change to make this happen?

<iframe src="assets/buck_converter_no_capacitor.html" width="100%" height="1000" style="border:0;" title="Buck converter without an output capacitor"></iframe>

**What does this show?**

You may have found that to reduce the ripple voltage whilst maintaining a desired output voltage, you must either reduce T or increase L.

However low values of T result in higher power losses in the transistor, thus less efficiency. Also, the inductor is one of the highest volume components in a converter, increasing L also means increasing the size of the inductor more than is reasonable.

Luckily we know we have the capacitor left to implement into the circuit. Let's see how we can use it to solve this problem in the next section.