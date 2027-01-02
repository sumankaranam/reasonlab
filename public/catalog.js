// id, path, topic, explanation, question, worked answer
export const catalog=[
 ['sphere','volume-of-sphere','Volume of a sphere','Stack circular discs and compare their combined volume with 4πr³/3. Thinner discs follow the curved boundary more closely.','What happens to volume when radius doubles?','All three factors of r double. Volume grows by 2 × 2 × 2 = 8.'],
 ['solids','cone-and-pyramid','Cone and pyramid volume','Compare slices of a cone and a pyramid with equal base areas and heights. Both volumes equal one third of base area times height.','How much area remains halfway from the tip?','Each width halves, so the slice covers a quarter of the base area.'],
 ['circle','area-of-circle','Area of a circle','Arrange alternating wedges into a strip. Its width approaches half the circumference and its height approaches the radius.','What is the area for radius 3?','Multiply 3π by 3 to get 9π square units.'],
 ['pythagoras','pythagoras-theorem','Pythagoras’ theorem','Arrange four identical right triangles around a square to see why a² + b² = c².','The legs measure 6 and 8. Find the longest side.','36 + 64 = 100. The square root is 10.'],
 ['fractions','equivalent-fractions','Equivalent fractions','Split two equal strips into different numbers of pieces. Compare the shaded length as you change the denominator.','How many twelfths make three quarters?','Divide each quarter into three. The shaded pieces now total 9 out of 12.'],
 ['probability','two-dice-probability','Probability with two dice','Explore all 36 equally likely ordered pairs of two fair independent dice. Count the pairs for each sum.','Which is more likely, a sum of 4 or 10?','They tie. Both have three pairs out of 36, a probability of 1/12.'],
 ['square','square-of-a-sum','Expanding (x + y)²','Cut a square into four parts. Two matching rectangles explain the middle term in x² + 2xy + y².','What is 13² using 10 and 3?','100 + 30 + 30 + 9 = 169.'],
 ['quadratics','quadratic-equations','Quadratic equations','Slide a parabola and watch its real roots change where the curve meets the horizontal axis.','Where does (x − 2)² − 9 meet zero?','x − 2 equals 3 or −3, giving x = 5 or −1.'],
 ['trig','sine-and-cosine','Sine and cosine','Rotate a point on a unit circle. Its horizontal coordinate is cosine and its vertical coordinate is sine.','What are the coordinates at 180°?','The point is on the far left at (−1, 0).'],
 ['calculus','derivative-of-x-squared','Derivative of x²','Shrink the gap between points on a parabola. The joining line approaches a tangent with slope 2x.','What is the slope at x = −2?','Twice −2 is −4. The curve slopes down as you move right.'],
 ['lift','how-elevators-work','Lift scheduling','Compare serving requests in arrival order with sweeping upwards before reversing direction. Count floors travelled.','Start on floor 4. Is 8 then 2 shorter than 2 then 8?','No. The first route takes 10 floors and the second takes 8.'],
 ['tour','travelling-salesman','Travelling salesman problem','Compare a nearest-neighbour tour with checking every order to find the shortest round trip.','With a fixed start and three other cities, how many visit orders exist?','There are 3 × 2 × 1 = 6, counting reverse orders separately.'],
 ['sort','sorting','Sorting algorithms','Watch bars move into increasing order. Compare how many comparisons and moves each sorting method needs.','How many adjacent swaps sort 3, 2, 1?','Three. Swap 3 and 2, then 3 and 1, then 2 and 1.'],
 ['search','binary-search','Binary search','Compare checking numbers one at a time with halving a sorted search range at every step.','Why must the values be in order?','Only then can a comparison with the middle safely rule out a whole side.'],
 ['maze','maze-search','Maze search','Trace how exploring one branch deeply differs from visiting nearby cells first in an unweighted maze.','Which approach guarantees the fewest moves?','Breadth-first search explores each distance before the next, so the first arrival is shortest.'],
 ['route','fastest-route','Fastest route','Explore a map with different travel costs and compare how Dijkstra and A* find a low-cost route.','Which wins, three steps costing 4 each or five costing 2 each?','Five steps take 10 time units, beating 12 for the shorter route.'],
 ['coins','coin-change','Coin change','Compare picking the largest coin first with building optimal answers from smaller totals.','Make 6 with coins of 1, 3 and 4. Can two coins beat greedy choice?','Yes. Greedy gives 4 + 1 + 1. Two coins of 3 suffice.'],
 ["pendulum","pendulum","Pendulum swings","Change the string length and release angle. Time a full swing.","How does a 100 cm pendulum compare with a 25 cm one?","Four times the length gives twice the period."],
 ["projectile","projectile-motion","Projectile motion","Launch a ball and see how angle and speed change its flight.","Which angle sends a ball farthest on level ground?","At 45°, sin(2θ) reaches 1. With no air resistance this maximises range."],
 ["light","refraction","Bending light","Follow a ray from air into water or glass and see it change direction.","What happens at zero degrees to the normal?","The ray slows in glass but continues straight ahead."],
 ["circuit","electric-circuit","Electric circuits","Adjust a battery and resistor to see current and power change.","What current flows at 6 volts through 10 ohms?","Divide 6 by 10 to get 0.6 amperes."],
 ["sound","sound-waves","Sound waves","Watch air particles move and compare frequency with wavelength.","Does a louder wave have to be higher in pitch?","No. Increase amplitude while keeping frequency fixed. The pitch stays the same."],
 ["floating","buoyancy","Float or sink?","Try the same block in different liquids and predict how much stays above the surface.","A block has half the density of water. How much floats above it?","Half the volume stays above water. The submerged half displaces enough water to balance the weight."],
 ["force","forces-and-motion","Forces and motion","Push a cart from both sides. Change its mass and watch the acceleration.","What happens if you double the mass but keep the same net force?","Acceleration halves because the same force moves twice as much mass."],
 ["orbit","planetary-orbits","Planetary orbits","Compare two planets circling the Sun and measure the length of a year.","Is a year at twice Earth’s distance twice as long?","It takes √8, or about 2.83 Earth years, to complete that orbit."],
 ['gravity','gravity','Gravity and free fall','Drop a ball on Earth, the Moon and Mars in a vacuum. Compare falling times from the same height.','How does quadrupling the drop height change the time?','Time doubles because the distance fallen is proportional to time squared.']
];
export function area(id){
 if(["gravity","pendulum","projectile","light","circuit","sound","floating","force","orbit"].includes(id))return 'science';
 return ['lift','tour','sort','search','maze','route','coins'].includes(id)?'algorithms':'maths';
}
export function urlFor(id){
 const [,slug]=catalog.find(row=>row[0]===id);
 return '/'+area(id)+'/'+slug;
}
