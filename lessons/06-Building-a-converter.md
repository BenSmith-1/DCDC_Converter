# Building a DC-DC Step Down Converter

let's build a DC-DC step down converter, step by step. We'll start simply, with a voltage source connected to a load resistor.

>[!NOTE]
> The notation for output voltage, Vo and Vout are used interchangeably in these materials.

![Building a DC-DC Step Down Converter](https://youtu.be/McpbTGCGDYs)

**Problems with ripple voltage**

<iframe src="assets/buck_converter_no_capacitor.html" width="100%" height="720" style="border:0;" title="Buck converter model"></iframe>

A ripple in the output voltage of a converter can cause many problems, logic errors in a micro controller, or fluctuations in torque in a motor. For phone chargers, there are optimal charging voltages and ripple voltage will result in the voltage being delivered to the phone to be consistently suboptimal.

Let's see how to solve this problem in the next section.