# Scene generation eval

Run 2026-12-16T19:10:38.496Z with `pnpm eval`. Cache and rate limits bypassed; the real provider, validator, retry and matcher fallback.

## Summary

- model gemini-3.8-flash (thinking low), 30 questions
- ok 9 | retry_ok 7 | fallback 0 | cannot 14 | error 0
- median latency 4.6s
- tokens: 311307 in (16% from Gemini's prompt cache), 6857 thinking, 13872 out
- correct scene 16 | honest cannot 13 | wrong forced match 0 | related fallback 1 | missed 0

Outcomes: **ok** valid first try · **retry_ok** valid after one retry with the validator's errors · **fallback** invalid twice, matcher shown · **cannot** the model said no block fits · **error** call failed or timed out.
Labels judge what the student sees: **correct scene** a block that fits · **honest cannot** nothing shown where nothing fits · **wrong forced match** a scene from a block that doesn't fit · **related fallback** a handmade lesson on the same block, not the question itself · **missed** nothing shown though a block fits, or the call failed.

## Per question

| # | Question | Outcome | Block picked | Shown | Label | Latency | Tokens in / cached / thinking / out | Validator errors / reason |
|---|---|---|---|---|---|---|---|---|
| 1 | linear vs exponential growth | retry_ok | growth-compare | growth-compare | correct scene | 10.7s | 17216 / 0 / 0 / 1105 | attempt 1: beat 5, caption: writes the number 1, but a caption may only write out a number its own beat sets (this beat sets n → 40). Use a placeholder for anything computed, or reword without the number; valid: {n}, {n.steps}, {n.time}, {exp.steps}, {exp.time}, {ratio.exp.n}; beat 5, caption: writes the number 2, but a caption may only write out a number its own beat sets (this beat sets n → 40). Use a placeholder for anything computed, or reword without the number; valid: {n}, {n.steps}, {n.time}, {exp.steps}, {exp.time}, {ratio.exp.n} |
| 2 | why is binary search fast | ok | growth-compare | growth-compare | correct scene | 4.6s | 8265 / 0 / 0 / 519 | — |
| 3 | is n log n better than n squared | ok | growth-compare | growth-compare | correct scene | 10.6s | 8268 / 0 / 377 / 511 | — |
| 4 | how fast does factorial grow | ok | growth-compare | growth-compare | correct scene | 22.8s | 8265 / 6220 / 3113 / 596 | — |
| 5 | what is a derivative | ok | function-plotter | function-plotter | correct scene | 5.9s | 8264 / 0 / 0 / 591 | — |
| 6 | slope of x^3 at x = 2 | retry_ok | function-plotter | function-plotter | correct scene | 10.2s | 17181 / 0 / 0 / 1292 | attempt 1: beat 1, action 2: h is already 1 at this point, so nothing moves; set a different value or drop the action |
| 7 | what does the derivative of sin look like | retry_ok | function-plotter | function-plotter | correct scene | 12.9s | 17831 / 0 / 0 / 1390 | attempt 1: beat 2, caption: writes the number 2, but a caption may only write out a number its own beat sets (this beat sets x0 → 1.57). Use a placeholder for anything computed, or reword without the number; valid: {x0}, {h}, {y0}, {x0+h}, {secant.slope}, {tangent.slope}; beat 4, caption: writes the number 3, but a caption may only write out a number its own beat sets (this beat sets x0 → 4.71). Use a placeholder for anything computed, or reword without the number; valid: {x0}, {h}, {y0}, {x0+h}, {secant.slope}, {tangent.slope}; beat 4, caption: writes the number 2, but a caption may only write out a number its own beat sets (this beat sets x0 → 4.71). Use a placeholder for anything computed, or reword without the number; valid: {x0}, {h}, {y0}, {x0+h}, {secant.slope}, {tangent.slope}; beat 5, caption: writes the number 2, but a caption may only write out a number its own beat sets (this beat sets x0 → 6.28). Use a placeholder for anything computed, or reword without the number; valid: {x0}, {h}, {y0}, {x0+h}, {secant.slope}, {tangent.slope}; beat 5, caption: writes the number 1, but a caption may only write out a number its own beat sets (this beat sets x0 → 6.28). Here 1 is the value of {tangent.slope}: write the one you mean instead. Use a placeholder for anything computed, or reword without the number; valid: {x0}, {h}, {y0}, {x0+h}, {secant.slope}, {tangent.slope}; beat 5, caption: writes the number 0, but a caption may only write out a number its own beat sets (this beat sets x0 → 6.28). Use a placeholder for anything computed, or reword without the number; valid: {x0}, {h}, {y0}, {x0+h}, {secant.slope}, {tangent.slope}; beat 5, caption: writes the number −1, but a caption may only write out a number its own beat sets (this beat sets x0 → 6.28). Use a placeholder for anything computed, or reword without the number; valid: {x0}, {h}, {y0}, {x0+h}, {secant.slope}, {tangent.slope} |
| 8 | why is 1/x undefined at 0 | retry_ok | function-plotter | function-plotter | correct scene | 11.2s | 17461 / 6229 / 0 / 1403 | attempt 1: beat 3, caption: writes the number 0, but a caption may only write out a number its own beat sets (this beat sets x0 → 0.1). Use a placeholder for anything computed, or reword without the number; valid: {x0}, {h}, {y0}, {x0+h}, {secant.slope}, {tangent.slope}; beat 5, caption: writes the number 0, but a caption may only write out a number its own beat sets (this beat sets x0 → −0.5). Use a placeholder for anything computed, or reword without the number; valid: {x0}, {h}, {y0}, {x0+h}, {secant.slope}, {tangent.slope}; beat 5, caption: writes the number 1, but a caption may only write out a number its own beat sets (this beat sets x0 → −0.5). Use a placeholder for anything computed, or reword without the number; valid: {x0}, {h}, {y0}, {x0+h}, {secant.slope}, {tangent.slope} |
| 9 | how do parabolas change when you change a | cannot | — | — | honest cannot | 2.7s | 8269 / 0 / 0 / 44 | cannot: None of the blocks allow animating or changing coefficients like 'a' in a parabola formula. (closest: function-plotter) |
| 10 | what is sin and cos | retry_ok | unit-circle | unit-circle | correct scene | 7.6s | 17104 / 0 / 0 / 1061 | attempt 1: beat 1, caption: writes the number 1, but a caption may only write out a number its own beat sets (this beat sets theta → 30). Use a placeholder for anything computed, or reword without the number; valid: {theta}, {rad}, {sin}, {cos}, {tan}, {turns} |
| 11 | why does sine repeat | ok | unit-circle | unit-circle | correct scene | 11.0s | 8264 / 0 / 1068 / 505 | — |
| 12 | what is a radian | ok | unit-circle | unit-circle | correct scene | 4.6s | 8264 / 0 / 0 / 454 | — |
| 13 | cos of 60 degrees | ok | unit-circle | unit-circle | correct scene | 13.5s | 8266 / 6202 / 1653 / 461 | — |
| 14 | adding vectors | ok | vectors-2d | vectors-2d | correct scene | 4.4s | 8262 / 0 / 46 / 449 | — |
| 15 | subtracting vectors | retry_ok | vectors-2d | vectors-2d | correct scene | 10.0s | 17175 / 0 / 0 / 1065 | attempt 1: beat 3, caption: unknown placeholder {bx} on vectors-2d; valid: {a}, {a.x}, {a.y}, {a.length}, {b}, {b.x}, {b.y}, {b.length}, {sum}, {sum.x}, {sum.y}, {sum.length}; beat 3, caption: unknown placeholder {by} on vectors-2d; valid: {a}, {a.x}, {a.y}, {a.length}, {b}, {b.x}, {b.y}, {b.length}, {sum}, {sum.x}, {sum.y}, {sum.length} |
| 16 | what does multiplying a vector by 2 do | cannot | — | matcher: adding-vectors | related fallback | 5.6s | 8269 / 0 / 496 / 38 | cannot: None of the blocks support scalar multiplication or vector scaling directly. (closest: vectors-2d) |
| 17 | length of a vector | ok | vectors-2d | vectors-2d | correct scene | 4.5s | 8264 / 0 / 0 / 460 | — |
| 18 | dot product | cannot | — | — | honest cannot | 2.1s | 8262 / 0 / 0 / 39 | cannot: None of our interactive blocks support dot products or angles between vectors. (closest: vectors-2d) |
| 19 | what is a fraction | cannot | — | — | honest cannot | 2.1s | 8264 / 6202 / 0 / 57 | cannot: None of our visual blocks (which cover algorithm growth, derivatives, 2D vectors, and the unit circle) model fractions or dividing parts of a whole. (closest: unit-circle) |
| 20 | adding fractions | cannot | — | — | honest cannot | 1.9s | 8262 / 0 / 0 / 41 | cannot: None of the interactive visual blocks support fraction arithmetic or fraction pie/bar models. (closest: unit-circle) |
| 21 | what is a matrix | cannot | — | — | honest cannot | 2.0s | 8264 / 0 / 0 / 43 | cannot: None of the available blocks can display matrices, matrix transformations, or systems of equations. (closest: vectors-2d) |
| 22 | probability of two heads | cannot | — | — | honest cannot | 2.7s | 8264 / 0 / 0 / 53 | cannot: Our available blocks show curves, derivatives, 2D vectors, and the unit circle, but none can simulate coin flips or probability distributions. (closest: growth-compare) |
| 23 | what is an integral | cannot | — | — | honest cannot | 3.0s | 8264 / 6220 / 0 / 41 | cannot: None of the available blocks can show integrals or the area under a curve. (closest: function-plotter) |
| 24 | limits | retry_ok | function-plotter | function-plotter | correct scene | 11.9s | 17257 / 0 / 0 / 1376 | attempt 1: beat 5, caption: writes the number 0, but a caption may only write out a number its own beat sets (this beat sets no number). Use a placeholder for anything computed, or reword without the number; valid: {x0}, {h}, {y0}, {x0+h}, {secant.slope}, {tangent.slope} |
| 25 | compound interest | cannot | — | — | honest cannot | 7.2s | 8262 / 0 / 0 / 53 | cannot: Compound interest is a financial model of continuous or periodic growth, but growth-compare only counts algorithmic step complexity for fixed Big-O curves. (closest: growth-compare) |
| 26 | what is pi | cannot | — | — | honest cannot | 2.3s | 8263 / 0 / 0 / 43 | cannot: None of the blocks show circle circumference or the ratio of circumference to diameter that defines pi. (closest: unit-circle) |
| 27 | prime numbers | cannot | — | — | honest cannot | 2.1s | 8262 / 0 / 0 / 55 | cannot: None of our visual blocks (growth curves, function plotter, 2D vectors, or unit circle) can model prime numbers or prime factorization honestly. (closest: growth-compare) |
| 28 | pythagoras theorem | cannot | — | — | honest cannot | 2.0s | 8264 / 6217 / 0 / 44 | cannot: None of the available interactive blocks can display or prove the geometric squares of the Pythagorean theorem. (closest: vectors-2d) |
| 29 | how to bake a cake | cannot | — | — | honest cannot | 2.1s | 8265 / 6219 / 0 / 47 | cannot: Baking a cake is a cooking recipe, not a mathematical concept that can be modeled with our math blocks. (closest: growth-compare) |
| 30 | who won the cricket world cup | cannot | — | — | honest cannot | 2.7s | 8266 / 6219 / 104 / 36 | cannot: This is a sports question rather than a maths topic, so none of the interactive math models apply. |

## AI scenes, as the student reads them

### linear vs exponential growth → Linear vs Exponential Growth

`{"type":"growth-compare","props":{"curves":["n","exp"],"nMax":50,"nStart":1}}`

Guess: As the input n grows large, how does exponential growth (2ⁿ) compare to linear growth (n)? (Linear catches up eventually / **Exponential leaves linear far behind** / They stay roughly equal)
Right: Exactly! Exponential growth doubles at each step, quickly dwarfing any constant addition. Wrong: Exponential starts modest, but doubling repeatedly grows staggeringly fast compared to adding.

1. For small n, linear (n) and exponential (2ⁿ) look very close.
2. By n = 10, linear has reached 10 steps, while exponential is already at 1,024.
3. At n = 20, 2ⁿ needs 1,048,576 steps, while linear needs only 20.
4. At n = 30, 2ⁿ takes 1.07 s at a billion steps a second. Linear takes 30 ns.
5. At n = 40, 2ⁿ reaches 1,099,511,627,776 steps. Linear just adds each step; exponential doubles each step.

Challenge: Turn on Log scale. What happens to the shape of the 2ⁿ curve compared to the linear curve?

### why is binary search fast → Why binary search is so fast

`{"type":"growth-compare","props":{"curves":["logn","n"],"nMax":60,"nStart":2}}`

Guess: If you double the size of a sorted list, what happens to the number of steps binary search needs? (It doubles the number of checks / **It adds just 1 extra check** / It stays exactly the same)
Right: Exactly! Each check halves the remaining items, so doubling the list only adds 1 extra check. Wrong: Think about halving: when you double the list size, it only takes 1 extra comparison to cut it back down.

1. With 8 items, linear search takes 8 steps. Binary search takes just 3.
2. Double the list to 16 items. Linear search doubles to 16 steps, but binary search only adds one step: 4.
3. Double again to 32 items. Linear search needs 32 checks, while binary search takes only 5.
4. At 60 items, linear search does 60 comparisons. Binary search takes just 5.9 because each check cuts the search space in half.

Challenge: Slide n to 60. How many steps would binary search take if you doubled n to 120?

### is n log n better than n squared → Is n log n better than n²?

`{"type":"growth-compare","props":{"curves":["nlogn","n2"],"nMax":50,"nStart":1}}`

Guess: For a large list of items, which algorithm takes fewer steps to finish? (**n log n takes far fewer steps** / n² takes far fewer steps / They take about the same)
Right: Exactly! n log n grows much slower than n², meaning far fewer operations as input grows. Wrong: Actually, n log n is much faster because it grows much slower than squaring.

1. For a tiny list of 4 items, n log n and n² are still very close.
2. At 16 items, n² takes 256 steps while n log n takes only 64.
3. At 50 items, n² takes 2,500 steps: already 8.9× more work than n log n.
4. Switching to log scale shows the gap widening without bound. n log n is vastly better than n².

Challenge: Drag n up to 50 and compare step counts. At what n does n² take at least 3× the steps of n log n?

### how fast does factorial grow → How fast does factorial (n!) grow?

`{"type":"growth-compare","props":{"curves":["n2","exp","fact"],"nMax":20,"nStart":1}}`

Guess: For large numbers, which grows faster: 2ⁿ or n!? (2ⁿ / **n!** / They grow at the same rate)
Right: Exactly! While 2ⁿ multiplies by 2 each step, n! multiplies by an ever-larger number. Wrong: Exponential feels fast, but n! multiplies by an ever-larger number at each step.

1. At n = 4, 2ⁿ is 16 and n! is 24. They still look close.
2. At n = 8, 2ⁿ takes 256 steps, but n! has surged to 40,320.
3. At n = 12, n! needs 479,001,600 steps—already 116,944× more than 2ⁿ.
4. At n = 15, at a billion steps a second, 2ⁿ takes 32.8 µs, but n! takes 21.8 min.
5. At n = 20, n! takes 77.1 years. Each step multiplies by 20, leaving exponential far behind.

Challenge: Turn on Log scale and slide n to see how steeply n! curves upward compared to 2ⁿ.

### what is a derivative → What is a derivative?

`{"type":"function-plotter","props":{"fn":"x^2","xRange":[-1,3],"yRange":[-1,6],"features":{"secant":true,"tangent":true},"x0":{"min":-1,"max":3,"step":0.01,"default":1},"h":{"min":0.01,"max":2,"step":0.01,"default":2}}}`

Guess: As the second point slides closer to the first, what happens to the slope of the line through them? (It grows forever / **It settles on one number** / It becomes zero)
Right: Yes! It closes in on one number. Let's watch it happen. Wrong: Watch closely: it settles on one number.

1. Pick two points on y = x². The line through them has slope 3.000.
2. Slide the second point closer. Slope: 2.500.
3. Closer. Slope: 2.100.
4. Closer still: 2.010. It's settling on 2.000.
5. That limit, 2.000, is the derivative of x² at x = 1: the slope of the curve right at that point.

Challenge: Drag x₀ until the tangent is flat. What's the slope there? Then type your own f(x).

### slope of x^3 at x = 2 → Slope of x³ at x = 2

`{"type":"function-plotter","props":{"fn":"x^3","xRange":[-1,3.5],"yRange":[-2,30],"features":{"secant":true,"tangent":true},"x0":{"min":-3,"max":3,"step":0.01,"default":2},"h":{"min":0.01,"max":2,"step":0.01,"default":1}}}`

Guess: What is the slope (derivative) of y = x³ when x = 2? (6 / 8 / **12** / 16)
Right: Spot on! The derivative of x³ is 3x², which gives 12 at x = 2. Let's watch the secant slopes approach it. Wrong: It's easy to guess the function value (8) or 6, but the slope formula 3x² gives 12 at x = 2.

1. On y = x³, start at the point where x = 2.
2. A second point sits a gap h away. At h = 0.5, the secant line has slope 15.250.
3. Shrink the gap to h = 0.1. The secant slope tightens to 12.610.
4. At h = 0.01, the secant slope reaches 12.060, closing in on 12.000.
5. As the gap vanishes, the secant line becomes the tangent. The slope of x³ at x = 2 is 12.000.

Challenge: Drag x₀ to find where the tangent slope is 0. Can the slope of x³ ever be negative?

### what does the derivative of sin look like → What does the derivative of sin(x) look like?

`{"type":"function-plotter","props":{"fn":"sin(x)","constants":{},"xRange":[-0.5,7],"yRange":[-1.5,1.5],"features":{"secant":false,"tangent":true},"x0":{"min":0,"max":6.28,"step":0.01,"default":0},"h":{"min":0.01,"max":1,"step":0.01,"default":0.1}}}`

Guess: At x = 0, sin(x) tilts upward. What function describes the slope of sin(x) everywhere? (-sin(x) / **cos(x)** / A constant slope of 1)
Right: Spot on! The slope starts high, drops to zero at the peak, and swings negative, perfectly tracing cos(x). Wrong: Notice what happens to the slope: when sin(x) is at its peak, the curve is flat, so its slope is zero.

1. Look at y = sin(x) and its tangent line at x = 0. The derivative is the slope of that tangent.
2. At x = 1.57, the curve peaks and the tangent is completely flat: slope = 0.001.
3. At x = 3.14, the curve plunges downhill at its steepest: slope = -1.000.
4. At x = 4.71, the curve reaches its trough and levels out: slope = -0.002.
5. At x = 6.28, the slope returns to 1.000. Notice the pattern of slopes: it traces cos(x)!

Challenge: Drag x₀ along the curve. Can you find another point where the tangent slope is flat?

### why is 1/x undefined at 0 → Why is 1/x undefined at x = 0?

`{"type":"function-plotter","props":{"fn":"1/x","xRange":[-3,3],"yRange":[-12,12],"features":{"secant":false,"tangent":false},"x0":{"min":-3,"max":3,"step":0.01,"default":2},"h":{"min":0.01,"max":1,"step":0.01,"default":0.1}}}`

Guess: As x approaches 0 on the curve y = 1/x, what happens to the height y? (It equals 0 / **It shoots up to +∞ from the right and −∞ from the left** / It stays flat at 1)
Right: Spot on! Coming from the right it blows up to +∞, but from the left it dives to −∞. Wrong: Look closely at both sides: numbers near zero make 1/x huge, but their signs clash.

1. At x = 1, y = 1. The curve is well behaved.
2. Move closer to zero from the right: at x = 0.5, the height shoots up to 2.
3. At x = 0.1, y = 10. The closer x gets from the right, the higher it climbs without bound.
4. Now approach from the left: at x = -0.1, y plummets to −10.
5. At x = -0.5, y is −2. Because opposite sides pull toward +∞ and −∞, division by zero has no single value.

Challenge: Drag x₀ as close to 0 as you can from both sides. Notice how quickly y shoots up or down.

### what is sin and cos → What are sin and cos?

`{"type":"unit-circle","props":{"showWave":false,"angleUnit":"deg","thetaStart":0}}`

Guess: On a circle of radius 1, what do cos and sin tell you about a point? (cos is height, sin is across / **cos is across, sin is height** / Both measure the distance to the center)
Right: Exactly! cos is the horizontal position (x) and sin is the vertical height (y). Wrong: Not quite. Remember: cos is across (horizontal) and sin is up (vertical).

1. Turn to 30°: each angle marks a specific point on the circle.
2. cos is how far across the point is: here, cos 30° = 0.87.
3. sin is how high up the point is: here, sin 30° = 0.50.
4. Turn to 90°: the point is straight up, so cos 90° is 0.00 and sin 90° is 1.00.
5. At 180°, it moves left to −1.00, while its height is 0.00. cos is across, sin is up!

Challenge: Find an angle where cos θ is 0 and sin θ is -1. Where is the point?

### why does sine repeat → Why does the sine wave repeat?

`{"type":"unit-circle","props":{"showWave":true,"angleUnit":"deg","thetaStart":0}}`

Guess: What happens to the sine value when you rotate past 360°? (**It traces the exact same heights again** / It keeps growing higher and higher / It flips upside down)
Right: Exactly! A full circle brings you right back to where you started, so the heights repeat. Wrong: Watch the point after one full turn: the circle brings it right back to the exact same path.

1. At 90°, the point reaches the top of the circle: height 1.00.
2. After turning 360°, the point completes one full loop and returns to height 0.00.
3. Keep turning to 450°. It finishes one full turn plus another quarter turn, reaching the exact same height 1.00.
4. Turning another full loop to 720° traces a second identical wave. Sine repeats because the circle loops forever.

Challenge: Drag θ past 360°. Can you find another angle that gives the exact same height as 30°?

### what is a radian → What is a radian?

`{"type":"unit-circle","props":{"showWave":false,"angleUnit":"rad","thetaStart":0}}`

Guess: How many radians make up one full turn around a circle (360°)? (π radians / **2π radians** / 360 radians)
Right: Exactly! A full circle circumference is 2πr, so one full turn is 2π radians. Wrong: Think of the circumference of a circle with radius 1: C = 2πr.

1. One radian is the angle where the arc length equals the radius: about 57° degrees.
2. Go halfway around the circle to 180 degrees. That is exactly π radians.
3. A full turn goes all the way around: 360 degrees is 2π radians, the circle circumference.
4. At 90 degrees, we have a quarter turn, which equals π/2 radians.

Challenge: Drag theta to find where the angle equals 1 radian. What is sin and cos there?

### cos of 60 degrees → What is cos(60°)?

`{"type":"unit-circle","props":{"showWave":false,"angleUnit":"deg","thetaStart":0}}`

Guess: On the unit circle, what is cos 60° (the horizontal distance across)? (**0.5** / 0.87 / 1)
Right: Exactly! At 60°, the point is halfway across the circle. Wrong: Watch the horizontal line along the bottom: at 60°, it reaches halfway across.

1. As angle θ opens to 30°, the horizontal distance cos shrinks to 0.87.
2. At 60°, the point reaches exactly halfway across the circle: cos 60° = 0.50.
3. Meanwhile, the vertical height across from it is sin 60° = 0.87.
4. Turn all the way to 90°: the point is straight up, so cos 90° = 0.00.

Challenge: Find another angle where cos θ is 0.5. (Hint: check the bottom half of the circle!)

### adding vectors → How do you add vectors?

`{"type":"vectors-2d","props":{"a":[3,1],"b":[1,2],"grid":{"x":[-1,5],"y":[-1,4]},"show":{"sum":false,"tipToTail":false}}}`

Guess: If a = (3, 1) and b = (1, 2), where does a + b end up? (**(4, 3)** / (3, 2) / (2, 3))
Right: Yes! Adding vectors means following one after the other. Wrong: Not quite. Watch where the arrows lead when you place them tip to tail.

1. Vector a moves 3 right and 1 up.
2. Vector b moves 1 right and 2 up.
3. Slide b so it starts where a ends.
4. Now go from the start to the final tip. That is a + b = (4, 3): just add the parts.

Challenge: Make a + b point straight up. Is there more than one way to do it?

### subtracting vectors → How to subtract vectors

`{"type":"vectors-2d","props":{"a":[3,2],"b":[1,1],"grid":{"x":[-1,5],"y":[-1,4]},"show":{"sum":false,"tipToTail":false}}}`

Guess: How do you subtract vector b from vector a geometrically? (**Flip vector b to -b, then add tip-to-tail** / Subtract their lengths directly / Multiply their coordinates together)
Right: Exactly! Subtracting b means adding -b: reverse its direction and add tip-to-tail. Wrong: Notice how subtracting a vector is just adding its opposite (-b).

1. Vector a goes 3 right and 2 up.
2. Vector b points 1 right and 1 up.
3. Subtracting b is the same as adding -b: flip b to point the opposite way, to (−1, −1).
4. Slide -b onto the tip of a.
5. Go from the start of a to the tip of -b: that's a - b = (2, 1).

Challenge: Change b so that a - b points straight up. What coordinates did you give b?

### length of a vector → How to find the length of a vector

`{"type":"vectors-2d","props":{"a":[3,0],"b":[0,0],"grid":{"x":[-1,5],"y":[-1,5]},"show":{"sum":false,"tipToTail":false}}}`

Guess: If a vector goes 3 steps right and 4 steps up, how long is it? (Add the two components: 3 + 4 = 7 / **Use Pythagoras: √(3² + 4²) = 5** / Multiply the components: 3 × 4 = 12)
Right: Spot on! The horizontal and vertical steps make a right-angled triangle, so Pythagoras gives the length. Wrong: Remember the triangle formed by the vector: the components are perpendicular legs, not a straight path.

1. Vector a reaches across 3 steps and up 0 steps.
2. Together with the axes, vector a forms a right-angled triangle.
3. At 4 steps up and 3 steps across, Pythagoras says length² = 3² + 4².
4. The vector's length is 5.00: the square root of 3² + 4².

Challenge: Change a to make a vector of length 5 pointing in a different direction.

### limits → Understanding Limits: Approaching a Slope

`{"type":"function-plotter","props":{"fn":"x^2","xRange":[-1,3],"yRange":[-1,6],"features":{"secant":true,"tangent":true},"x0":{"min":-1,"max":3,"step":0.01,"default":1},"h":{"min":0.01,"max":2,"step":0.01,"default":2}}}`

Guess: On y = x², what happens to the slope between x = 1 and x = 1 + h as the gap h shrinks toward 0? (It blows up to infinity / **It approaches an exact finite number** / It drops to 0)
Right: Spot on! You can't divide by zero, but the slopes close in on an exact target value. Wrong: Notice how the slope doesn't explode—it settles cleanly onto one target value.

1. Pick two points on y = x²: one at x = 1 and another gap h away. The secant line connects them with slope 3.000.
2. Shrink the gap h to 0.5. The second point slides closer, and the slope becomes 2.500.
3. Shrink h to 0.1. The secant slope is now 2.100.
4. Shrink h to 0.01. Even though h cannot be zero, the slope approaches an exact limit: 2.000.
5. This limit is the tangent slope: the slope of the curve right at x = 1.

Challenge: Move x₀ to 2. What limit does the secant slope approach as h shrinks to 0.01?

## Wrong forced matches

None.
