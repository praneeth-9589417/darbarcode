'use strict';
// Each task supplies a validator, a separate answer key, and one editable Python function.
(()=>{
const arr=Array.isArray, int=(v,min=0,max=99)=>Number.isInteger(v)&&v>=min&&v<=max;
const list=(v,lo=0,hi=99,min=1,max=16)=>arr(v)&&int(v.length,min,max)&&v.every(x=>int(x,lo,hi));
const pair=v=>arr(v)&&v.length===2;
const ordered=v=>v.every((a,i)=>!i||v[i-1]<=a);
const sum=v=>v.reduce((a,b)=>a+b,0);
const make=(n,f)=>Array.from({length:n},(_,i)=>f(i));
function add(id,title,level,topic,fn,arg,art,tagline,story,task,format,example,input,constraint,tests,valid,key,hints,note,cost,body){
 const image='folio'+(tasks.length-2);
 const head='def '+fn+'('+arg+'):\n';
 const starter=head+'    """'+tagline+'"""\n    # Write your solution here.\n    pass\n';
 const solution=head+body.trim().split('\n').map(s=>s?'    '+s:'').join('\n')+'\n';
 tasks.push({id,title,level,topic,image,fn,arg,art,tagline,story,task,format,example,input,constraint,tests,samples:tests.slice(0,3),valid,key,hints,note,cost,starter,solution});
}
add('pearls','Pearls of Mewar','Easy','Two pointers','pearl_pairs','prices',
'A goldsmith holds a string of pearls above red velvet.',
'Count pairs of pearls worth exactly 100 rupees.',
'At the lake palace in Udaipur, a goldsmith lays out pearls from least to most expensive. The Maharani has set aside exactly 100 rupees for a pair of earrings.',
'Count all pairs of distinct positions whose prices add to 100. A pearl may appear in several possible pairs.',
'Return an integer. Prices are sorted and distinct, so count each pair once.',
'The pairs are 12 + 88 and 29 + 71. A single pearl worth 50 cannot pair with itself.',
'Sorted prices','1 to 16 distinct integers from 1 to 99, in increasing order.',
[[12,29,45,50,71,88],[50],[1,2,98,99],[2,9,10],[30,70],[1,20,50,51,80,99],[21,49,50,51,79],[3,5,40,60,95]],
v=>list(v,1)&&ordered(v)&&new Set(v).size===v.length,
v=>sum(v.map((p,i)=>v.slice(i+1).filter(q=>p+q===100).length)),
['Start at the two ends. What can you discard if the pair is too cheap?','When you find a pair, both prices have only one possible partner.'],
'Move the cheaper end inward if the sum is small. Move the expensive end inward if it is large. An exact match lets you move both.',
'O(n) time and O(1) extra space.',
`left, right = 0, len(prices) - 1
pairs = 0
while left < right:
    total = prices[left] + prices[right]
    if total == 100:
        pairs += 1
    if total <= 100:
        left += 1
    if total >= 100:
        right -= 1
return pairs`);
add('spices','The Spice Balance','Easy','Prefix sums','balance_index','weights',
'A merchant weighs spices on a brass balance.',
'Find the first jar that balances the two sides.',
'The ruler of Kozhikode is inspecting the pepper harvest. A merchant must lift one jar from a row so that the jars remaining to its left and right weigh the same.',
'Find the smallest zero-based index where the sum before that jar equals the sum after it. The lifted jar contributes to neither side.',
'Return that index, or −1 if none works. An empty side weighs zero.',
'Lift jar 3, weighing 6. The left jars weigh 1 + 7 + 3 = 11 and the right jars weigh 5 + 6 = 11.',
'Jar weights','1 to 20 integers between 0 and 99.',
[[1,7,3,6,5,6],[2,4,7],[0,0,0],[8],[0,2,0],[3,3],[2,1,1,2],[4,0,0],[2,0,2,0,1,1]],
v=>list(v,0,99,1,20),v=>v.findIndex((_,i)=>sum(v.slice(0,i))===sum(v.slice(i+1))),
['Compute the weight of every jar once.','Subtract the current jar from the right side before comparing.'],
'Keep a running sum on each side of the lifted jar. After the comparison, add it to the left for the next step.',
'O(n) time and O(1) extra space.',
`left, right = 0, sum(weights)
for i, weight in enumerate(weights):
    right -= weight
    if left == right:
        return i
    left += weight
return -1`);
add('drums','Drums of Mysuru','Easy','Sliding window','loudest','data',
'Two ceremonial drummers perform beside the palace.',
'Find the loudest stretch of consecutive beats.',
'The Dasara procession will enter the palace grounds to a short drum solo. The court musician may lift one uninterrupted passage from a longer performance.',
'Given [beats, k], return the greatest total intensity of any k consecutive beats.',
'Return the sum, even when different stretches have the same total.',
'The best three beats are 8, 3 and 7. Their combined intensity is 18.',
'[beats, k]','1 to 20 beats between 0 and 99. Choose k from 1 to the number of beats.',
[[[2,1,8,3,7,1],3],[[9,2,6],1],[[5,5,5],3],[[0],1],[[4,4,0,0,4],2],[[1,2,3,4],2],[[2,0,0,9],3],[[0,0,0],2]],
v=>pair(v)&&list(v[0],0,99,1,20)&&int(v[1],1,v[0].length),
([a,k])=>Math.max(...make(a.length-k+1,i=>sum(a.slice(i,i+k)))),
['Start with the sum of the first k beats.','One beat leaves and one enters each time the passage shifts.'],
'Track a fixed-size window, updating its sum with a subtraction and an addition. Remember the largest sum seen.',
'O(n) time and O(1) extra space.',
`beats, k = data
total = sum(beats[i] for i in range(k))
best = total
for i in range(k, len(beats)):
    total += beats[i] - beats[i-k]
    best = max(best, total)
return best`);
add('sapphires','The Sapphire Casket','Easy','Binary search','first_gem','data',
'A Maharani studies sapphires in a gold casket.',
'Locate the first sapphire large enough for a crown.',
'The Jaipur lapidary sorts sapphires by weight. The crown has room for the lightest stone that meets the Maharani’s request. She wants the earliest match in the tray.',
'Given [weights, target], find the first zero-based index whose weight is at least the target. Weights are sorted in nondecreasing order.',
'Return the length of the tray when no stone qualifies. Aim for logarithmic time.',
'The first sapphire weighing at least 7 is at index 2. The next stone also weighs 7.',
'[weights, target]','0 to 20 sorted integers from 0 to 99. Target is from 0 to 100.',
[[[2,4,7,7,9,14],7],[[3,8,11],12],[[],3],[[5],0],[[4,4,4,4],4],[[0,0,1,2],1],[[2,4,8,11],5],[[9],9],[[1,2,3],100]],
v=>pair(v)&&list(v[0],0,99,0,20)&&ordered(v[0])&&int(v[1],0,100),
([a,x])=>a.filter(n=>n<x).length,
['Keep the possible insertion point in a half-open interval.','An exact match might have an equal neighbor on the left.'],
'If the middle stone is too light, discard it and everything before it. Otherwise keep its position as the upper bound.',
'O(log n) time and O(1) extra space.',
`weights, target = data
lo, hi = 0, len(weights)
while lo < hi:
    mid = (lo + hi) // 2
    if weights[mid] < target:
        lo = mid + 1
    else:
        hi = mid
return lo`);


add('peacock','The Peacock Fan','Easy','Hash maps','rare_feather','colors',
'A peacock opens its tail among flowers in a palace garden.',
'Find the first feather whose color appears only once.',
'In the gardens of Bundi, a fan maker collects fallen peacock feathers. Only a color that occurs once may be placed at the centre of the royal fan.',
'Each capital letter represents a color. Return the zero-based position of the first letter that occurs exactly once in the entire string.',
'Return −1 if every color repeats. Enter a JSON string with double quotes.',
'B, G and R repeat in the string. The first single color is Y at index 3.',
'Color string','A quoted string of 1 to 24 uppercase English letters.',
['BGRYGRBP','ABBA','Z','AABBCCD','TTEER','ABCABC','AAAAABCAAAA','XYXZYY'],
v=>typeof v==='string'&&/^[A-Z]{1,24}$/.test(v),
s=>[...s].findIndex(c=>s.indexOf(c)===s.lastIndexOf(c)),
['Seeing a new letter once does not guarantee it stays unique.','After counting, visit the letters in their original order.'],
'Count every color in a dictionary, then return the first position with a count of one.',
'O(n) time and O(1) extra space for a fixed alphabet.',
`from collections import Counter
counts = Counter(colors)
for i, color in enumerate(colors):
    if counts[color] == 1:
        return i
return -1`);
add('gates','Gates of Fatehpur','Easy','Stacks','safe_return','gates',
'Rows of illuminated sandstone arches in a fort at night.',
'Check that every gate is closed in the right order.',
'At nightfall a guard crosses a series of palace gates and returns along the same corridors. His ledger marks every gate he opens and every gate he closes.',
'An opening bracket enters a gate. A closing bracket must match the most recently opened gate still on the stack. Check all three pairs (), [] and {}.',
'Return 1 when all gates close correctly, otherwise 0. An empty ledger is valid.',
'In the first record, the round and square gates close before the outer gate. The final pair opens and closes separately.',
'Gate ledger','A quoted string of up to 24 bracket characters.',
['{[()]}()','([)]','',']','[]{}()','(((','([]){[()]}','{[}]','(()))','{}[[]]'],
s=>typeof s==='string'&&s.length<=24&&[...s].every(c=>'[](){}'.includes(c)),
s=>{let old;do{old=s;s=s.replaceAll('()','').replaceAll('{}','').replaceAll('[]','')}while(old!==s);return +!s.length},
['A closing gate must match the newest opening.','Check for an empty stack before removing a gate.'],
'Push openers. For each closer, pop and compare its expected opener. Check that the stack is empty at the end.',
'O(n) time and O(n) extra space.',
`stack = []
need = {')': '(', ']': '[', '}': '{'}
for gate in gates:
    if gate in need:
        if not stack or stack.pop() != need[gate]:
            return 0
    else:
        stack.append(gate)
return int(not stack)`);
add('palanquin','Palanquin Watch','Medium','Circular queue','watch_order','data',
'A gilded palanquin travels with its bearers through flowering trees.',
'Rotate the bearers and list their order of rest.',
'The bearers of the queen’s palanquin wait in a circle at a hill shrine. The steward counts around them, sending every kth bearer to rest.',
'Given [n, k], start with bearers 1 through n. Count the current bearer as 1. Remove the kth, then start the next count at the following bearer.',
'Return all n labels in removal order, including the last bearer.',
'With five bearers, every second one rests. First 2 and 4 leave, then the count wraps around to 1.',
'[bearers, k]','n is from 1 to 18. k is from 1 to 100.',
[[5,2],[7,3],[1,5],[6,1],[4,9],[8,2],[9,100],[12,5],[2,2]],
v=>pair(v)&&int(v[0],1,18)&&int(v[1],1,100),
([n,k])=>{let a=make(n,i=>i+1),i=0,res=[];while(a.length){i=(i+k-1)%a.length;res.push(...a.splice(i,1))}return res},
['Make the next bearer the front of a queue.','Move k − 1 people to the back and remove the front.'],
'A deque can rotate the count to the front. Remove that bearer and repeat with the smaller circle.',
'O(n × min(n, k)) time and O(n) space.',
`from collections import deque
n, k = data
circle = deque(range(1, n + 1))
order = []
while circle:
    circle.rotate(-(k - 1))
    order.append(circle.popleft())
return order`);
add('banners','Two Royal Banners','Medium','Longest common subsequence','shared_motifs','banners',
'Two embroidered pennants flutter on a palace rampart.',
'Find the longest motif sequence shared by two banners.',
'Two weaving houses in Banaras offer embroidered banners for a wedding. The court wants a third banner using motifs that appear in the same order on both.',
'Each uppercase letter is a motif. You may skip letters in either banner without rearranging the rest. Find the length of the longest common subsequence.',
'Return an integer. A motif may be used only as many times as it appears in both strings.',
'LOTUS and LOUTS share L, O, T, S in order. T and U cannot both be kept after O in the same sequence.',
'[first banner, second banner]','Two quoted uppercase English strings of up to 10 letters each.',
[['LOTUS','LOUTS'],['RANI','RAIN'],['ABC','XYZ'],['','LOTUS'],['A','A'],['ABAB','BABA'],['GOLD','GOLD'],['ABCDE','EDCBA'],['AAABBB','ABAABB'],['','']],
v=>pair(v)&&v.every(x=>typeof x==='string'&&/^[A-Z]{0,10}$/.test(x)),
([a,b])=>{let best=0;for(let m=0;m<(1<<a.length);m++){let j=-1,k=0;for(let i=0;i<a.length;i++)if(m>>i&1){j=b.indexOf(a[i],j+1);if(j<0)break;k++}if(j>=0)best=Math.max(best,k)}return best},
['Start with an empty prefix of each banner.','On a match, extend the diagonal. Otherwise keep the better result from above or left.'],
'Each cell stores the best length for two prefixes. A matched pair extends the shorter prefixes by one. A mismatch can skip a letter on either banner.',
'O(mn) time and O(mn) space.',
`a, b = banners
dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
for i, x in enumerate(a, 1):
    for j, y in enumerate(b, 1):
        if x == y:
            dp[i][j] = dp[i-1][j-1] + 1
        else:
            dp[i][j] = max(dp[i-1][j], dp[i][j-1])
return dp[-1][-1]`);
add('audiences','A Day in Durbar','Medium','Greedy intervals','audiences','requests',
'An envoy presents a scroll to the seated Maharaja.',
'Fit as many audiences as possible into the royal day.',
'Envoys have arrived at the court of Amber. Each asks for an uninterrupted audience at a fixed time. The Maharaja can receive only one delegation at once.',
'Each request is [start, end]. Select the greatest possible number of non-overlapping requests. One audience may start exactly when another ends.',
'Return the maximum count. Times are integers and requests can arrive in any order.',
'Choose [1,3], [3,5] and [5,7]. The long request [0,6] would take up most of the day.',
'Audience intervals','0 to 12 pairs with 0 ≤ start < end ≤ 24.',
[[[0,6],[1,3],[3,5],[4,7],[5,7]],[[1,5],[1,5]],[],[[0,24]],[[5,7],[1,4],[4,5]],[[0,1],[2,3],[1,2],[3,4]],[[2,8],[3,4],[4,6],[7,9]],[[0,4],[2,5],[3,6]]],
v=>arr(v)&&v.length<=12&&v.every(x=>pair(x)&&int(x[0],0,23)&&int(x[1],x[0]+1,24)),
v=>{const dp=[0];for(let t=1;t<=24;t++)dp[t]=Math.max(dp[t-1],...v.filter(x=>x[1]===t).map(([s])=>dp[s]+1));return dp[24]},
['Would an audience that ends earlier leave more options?','Sort by finishing time. Take a meeting when its start is at least the last finish.'],
'The earliest finishing compatible audience leaves the most time available. Exchange the first audience of any optimum for this one, then repeat.',
'O(n log n) time and O(n) space for sorting.',
`end = count = 0
for start, finish in sorted(requests, key=lambda x: x[1]):
    if start >= end:
        count += 1
        end = finish
return count`);
add('jewels','The Travelling Treasury','Hard','0/1 knapsack','pack_jewels','data',
'A jeweller chooses an anklet for a travel chest.',
'Choose the richest set of jewels that fits the chest.',
'Before the court moves to its summer palace, the jeweller must pack a single chest. Every jewel has a weight and an appraised value. Each piece is unique.',
'Given [capacity, jewels], each jewel is [weight, value]. Maximize the total value without exceeding capacity. Use each jewel at most once.',
'Return the greatest total value. You can leave space unused.',
'With room for 7, take the jewels of weights 3 and 4. Their values add to 9.',
'[capacity, jewels]','Capacity 0 to 20. Up to 12 jewels with weights 1 to 30 and values 0 to 99.',
[[7,[[2,3],[3,4],[4,5],[5,5]]],[2,[[3,8]]],[0,[[1,7]]],[9,[]],[6,[[2,5]]],[10,[[5,9],[5,9],[10,17]]],[4,[[1,2],[2,4],[3,7]]],[10,[[9,11],[2,3],[4,7],[4,7]]],[20,[[2,5],[4,1],[10,23],[5,24],[1,4]]]],
v=>pair(v)&&int(v[0],0,20)&&arr(v[1])&&v[1].length<=12&&v[1].every(x=>pair(x)&&int(x[0],1,30)&&int(x[1])),
([cap,v])=>{function f(i,c){if(i===v.length)return 0;let [w,p]=v[i];return Math.max(f(i+1,c),w<=c?p+f(i+1,c-w):0)}return f(0,cap)},
['For each jewel you can either take it or leave it.','Update capacities from high to low so a jewel cannot be used twice.'],
'For every capacity, store the best value using only jewels seen so far. Descending updates preserve the previous row’s smaller capacities.',
'O(nC) time and O(C) space for capacity C.',
`capacity, jewels = data
best = [0] * (capacity + 1)
for weight, value in jewels:
    for c in range(capacity, weight - 1, -1):
        best[c] = max(best[c], best[c-weight] + value)
return best[capacity]`);


add('mint','The Royal Mint','Medium','Coin change','fewest_coins','data',
'A craftsman strikes a gold coin in the palace mint.',
'Pay the royal stipend using the fewest coins.',
'The mint at Gwalior must pay each rider an exact stipend. The treasurer has unlimited coins of the given denominations, but each pouch must be as light as possible.',
'Given [coins, amount], find the minimum number of coins needed to pay exactly that amount. You may repeat any denomination.',
'Return −1 for an impossible amount. Paying zero requires zero coins.',
'For 6 rupees, two coins of 3 beat a coin of 4 and two coins of 1.',
'[coins, amount]','1 to 8 denominations from 1 to 50. Amount from 0 to 60.',
[[[1,3,4],6],[[2,5],3],[[7],0],[[3],9],[[2,2],4],[[11,7,2],21],[[6,7],8],[[13,9,5,1],60],[[1],60]],
v=>pair(v)&&list(v[0],1,50,1,8)&&int(v[1],0,60),
([cs,n])=>{const q=[[0,0]],seen=new Set([0]);for(let [x,d] of q){if(x===n)return d;for(let c of cs)if(x+c<=n&&!seen.has(x+c)){q.push([x+c,d+1]);seen.add(x+c)}}return -1},
['The largest coin can lead to a longer solution.','Think about the last coin and the smaller amount it leaves.'],
'Start with zero coins for zero rupees. For each amount, try each possible last coin and take the smallest reachable count.',
'O(amount × number of coins) time and O(amount) space.',
`coins, amount = data
inf = amount + 1
best = [0] + [inf] * amount
for total in range(1, amount + 1):
    for c in coins:
        if c <= total:
            best[total] = min(best[total], best[total-c] + 1)
return -1 if best[amount] == inf else best[amount]`);
add('stepwell','Steps of the Baori','Medium','Dynamic programming','ways_down','data',
'Stone stairs lead down to the green water of a stepwell.',
'Count safe ways down a damaged stepwell.',
'After the first monsoon rains, a water carrier must descend from the queen’s terrace to the pool. Some stones have cracked. The keeper has marked them with red chalk.',
'Given [n, broken], start at 0 and reach step n using moves of one or two steps. Never land on a broken stone. Count all different move sequences.',
'You may jump over a broken step. If the last stone itself is broken there is no route.',
'For five steps with stone 3 broken, both paths must use the jump from 2 to 4. There are two ways to reach 2.',
'[last step, broken steps]','1 to 24 steps. List any distinct broken step numbers from 1 to n.',
[[5,[3]],[4,[]],[3,[1,2]],[1,[]],[1,[1]],[2,[1]],[9,[4,7]],[13,[13]],[24,[]]],
v=>pair(v)&&int(v[0],1,24)&&list(v[1],1,v[0],0,v[0])&&new Set(v[1]).size===v[1].length,
([n,b])=>{const f=i=>i===n?1:(i>n?0:[i+1,i+2].reduce((s,k)=>s+(b.includes(k)?0:f(k)),0));return f(0)},
['There is one way to stand at the start.','A safe step receives paths from its two predecessors.'],
'Work forward from step zero. A broken step gets zero ways, and every safe step adds the counts from the previous two positions.',
'O(n) time and O(n) space.',
`n, broken = data
blocked = set(broken)
ways = [1] + [0] * n
for i in range(1, n + 1):
    if i not in blocked:
        ways[i] = ways[i-1]
        if i >= 2:
            ways[i] += ways[i-2]
return ways[n]`);
const validGrid=g=>arr(g)&&int(g.length,1,8)&&g.every(r=>list(r,0,1,1,8)&&r.length===g[0].length);
const adj=(r,c)=>[[r+1,c],[r,c+1],[r-1,c],[r,c-1]];
const maps=[[[1,1,0,0,1],[0,1,0,1,1],[1,0,0,0,0],[1,1,0,1,0]],[[1,0],[0,1]],[[0]],[[1]],[[0,0,0],[0,0,0]],[[1,1,1],[1,1,1]],[[1,0,1,0,1]],[[1],[1],[0],[1]],make(8,i=>make(8,j=>(i+j)%2))];
add('islands','Monsoon Gardens','Medium','Depth-first search','count_gardens','land',
'White pavilions stand on flowering islands surrounded by blue water.',
'Count the islands left by the monsoon.',
'The gardens of the lake palace are flooded. The head gardener needs one boat for each isolated patch of land, regardless of its size.',
'In a rectangular grid, 1 is land and 0 is water. Cells joined by an edge belong to the same garden. Diagonal contact does not join two gardens.',
'Return the number of connected groups of land.',
'Four groups remain. The upper-left garden and the small group below it touch only at a corner.',
'Land grid','A rectangular grid of 0s and 1s, from 1 × 1 to 8 × 8.',
maps,validGrid,g=>{let a=g.map(r=>r.slice()),n=0;function flood(i,j){if(!a[i]?.[j])return;a[i][j]=0;adj(i,j).forEach(([r,c])=>flood(r,c))}a.forEach((r,i)=>r.forEach((x,j)=>{if(x){n++;flood(i,j)}}));return n},
['Start a new garden whenever you find unvisited land.','A stack can hold neighboring cells waiting to be explored.'],
'Flood each new patch with a depth-first search. Mark cells as soon as they enter the stack, so they enter only once.',
'O(rows × columns) time and space.',
`rows, cols = len(land), len(land[0])
count = 0
for r in range(rows):
    for c in range(cols):
        if land[r][c] == 0:
            continue
        count += 1
        stack = [(r, c)]
        land[r][c] = 0
        while stack:
            i, j = stack.pop()
            for x, y in ((i-1,j), (i+1,j), (i,j-1), (i,j+1)):
                if 0 <= x < rows and 0 <= y < cols and land[x][y]:
                    land[x][y] = 0
                    stack.append((x, y))
return count`);
add('maze','The Palace Maze','Medium','Breadth-first search','escape','maze',
'A courier carries a scroll through a walled hedge maze.',
'Deliver a scroll through the maze in the fewest moves.',
'A courier enters the palace gardens at the northwest corner. The queen awaits a treaty in the southeast pavilion, behind a maze of tall hedges.',
'Walk from the top-left to the bottom-right cell. Move one cell up, down, left or right. A 0 is a path and a 1 is a hedge.',
'Return the fewest moves, or −1 if either endpoint is blocked or no path exists. The start costs zero moves.',
'The messenger can reach the pavilion in seven moves. Counting the starting square would add one move too many.',
'Maze grid','A rectangular grid of 0s and 1s, from 1 × 1 to 8 × 8.',
[[[0,1,0,0,0],[0,0,0,1,0],[1,1,0,1,0],[0,0,0,0,0]],[[0,1],[1,0]],[[0]],[[1]],[[0,0,1]],[[0],[0],[0]],[[1,0],[0,0]],[[0,0,0],[1,1,0],[0,0,0],[0,1,1],[0,0,0]],make(8,i=>make(8,j=>0))],
validGrid,g=>{let d=g.map(r=>r.map(()=>100));if(!g[0][0])d[0][0]=0;for(let h=0;h<g.length*g[0].length;h++)g.forEach((row,i)=>row.forEach((x,j)=>{if(!x)d[i][j]=Math.min(d[i][j],...adj(i,j).map(([p,q])=>(d[p]?.[q]??100)+1))}));const end=d.at(-1).at(-1);return end===100?-1:end},
['Every move has equal cost. Visit all cells at distance 1 before distance 2.','Mark a cell visited when you add it to the queue.'],
'Breadth-first search explores the maze in distance layers. The first arrival at the southeast corner is the shortest route.',
'O(rows × columns) time and space.',
`from collections import deque
if maze[0][0] or maze[-1][-1]:
    return -1
rows, cols = len(maze), len(maze[0])
queue = deque([(0, 0, 0)])
seen = {(0, 0)}
while queue:
    r, c, d = queue.popleft()
    if (r, c) == (rows - 1, cols - 1):
        return d
    for i, j in ((r-1,c), (r+1,c), (r,c-1), (r,c+1)):
        if (0 <= i < rows and 0 <= j < cols
                and not maze[i][j] and (i,j) not in seen):
            seen.add((i, j))
            queue.append((i, j, d + 1))
return -1`);
const roads=[[5,[[0,1,2],[0,2,8],[1,2,3],[1,3,9],[2,4,4],[3,4,1]]],[3,[[0,1,2]]],[1,[]],[4,[[1,0,3],[2,1,2],[3,2,5]]],[4,[[0,3,7],[0,2,4],[2,1,1],[1,3,2]]],[3,[[0,2,1]]],[3,[[1,0,1],[1,2,1],[2,0,1]]],[6,[[0,1,8],[0,3,1],[1,4,9],[2,3,2],[2,5,4],[3,5,9],[4,5,1]]],[2,[]]];
const network=(v,weighted=true)=>pair(v)&&int(v[0],1,8)&&arr(v[1])&&v[1].length<=12&&v[1].every(e=>arr(e)&&e.length===(weighted?3:2)&&int(e[0],0,v[0]-1)&&int(e[1],0,v[0]-1)&&e[0]!==e[1]&&(!weighted||int(e[2],1,99)))&&new Set(v[1].map(([a,b])=>weighted?[a,b].sort().join():[a,b].join())).size===v[1].length;
const roadLimit='1 to 8 places. Up to 12 distinct undirected roads [a, b, cost] between different places, with costs 1 to 99.';
add('rider','The Deccan Dispatch','Hard','Dijkstra’s algorithm','fastest_ride','data',
'A rider on a white horse crosses the Deccan at sunset.',
'Find the quickest ride to the farthest numbered city.',
'At sunset, the royal postmaster hands a rider a sealed message. Each road takes a different number of hours and a detour can beat the most direct road.',
'Given [n, roads], cities are numbered 0 through n − 1. Each [a, b, hours] works in both directions. Travel from city 0 to city n − 1.',
'Return the minimum total hours, or −1 if unreachable.',
'Ride through 0, 1, 2 and 4 for a total of 2 + 3 + 4 = 9 hours.',
'[cities, roads]',roadLimit,roads,v=>network(v),
([n,e])=>{const d=make(n,i=>make(n,j=>i===j?0:Infinity));for(let [i,j,w] of e)d[i][j]=d[j][i]=w;for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);return isFinite(d[0][n-1])?d[0][n-1]:-1},
['A queue ordered by total time works better than one ordered by arrival.','Ignore a heap entry when you already know a faster route to that city.'],
'Always expand the city with the least known travel time. Positive roads guarantee that its distance is final. Relax every adjacent route.',
'O((V + E) log V) time and O(V + E) space.',
`from heapq import heappush, heappop
n, roads = data
adj = [[] for _ in range(n)]
for a, b, hours in roads:
    adj[a].append((b, hours))
    adj[b].append((a, hours))
dist = [0] + [float("inf")] * (n - 1)
heap = [(0, 0)]
while heap:
    t, city = heappop(heap)
    if t != dist[city]:
        continue
    if city == n - 1:
        return t
    for other, hours in adj[city]:
        if t + hours < dist[other]:
            dist[other] = t + hours
            heappush(heap, (dist[other], other))
return -1`);
add('forts','Forts of the Aravallis','Hard','Minimum spanning tree','join_forts','data',
'Hill forts are linked by winding roads in the Aravallis.',
'Link every hill fort for the lowest total cost.',
'The monsoon has damaged roads across the Aravallis. The council will fund only the repairs needed to connect the entire chain of forts.',
'Given [n, roads], forts are numbered 0 through n − 1. Each [a, b, cost] restores a two-way road. Pay for a road once, regardless of how often it is used.',
'Return the least cost that connects all forts, or −1 if this is impossible. One fort needs no roads.',
'The roads of costs 1, 2, 3 and 4 link all five forts for a total of 10.',
'[forts, roads]',roadLimit,roads,v=>network(v),
([n,e])=>{let seen=new Set([0]),s=0;while(seen.size<n){let q=e.filter(([a,b])=>seen.has(a)!==seen.has(b)).sort((a,b)=>a[2]-b[2])[0];if(!q)return -1;seen.add(q[0]);seen.add(q[1]);s+=q[2]}return s},
['Start with every fort in its own group.','Process roads cheapest first. Skip a road if both ends are already in the same group.'],
'Kruskal’s algorithm joins distinct components by increasing cost. A disjoint-set structure identifies cycles. A spanning tree has exactly n − 1 roads.',
'O(V + E log E) time and O(V + E) space.',
`n, roads = data
parent = list(range(n))
size = [1] * n
def root(i):
    while i != parent[i]:
        parent[i] = parent[parent[i]]
        i = parent[i]
    return i
cost = count = 0
for a, b, price in sorted(roads, key=lambda x: x[2]):
    x, y = root(a), root(b)
    if x == y:
        continue
    if size[x] < size[y]:
        x, y = y, x
    parent[y] = x
    size[x] += size[y]
    cost += price
    count += 1
return cost if count == n - 1 else -1`);


add('dynasty','The Banyan Dynasty','Medium','Binary trees','portrait_order','tree',
'Two generations sit below a banyan tree hung with ancestral portraits.',
'Read the royal portraits in zigzag order.',
'The court historian hangs a portrait for each ruler on a branching family tree. A silk ribbon crosses each generation, reversing direction at every level.',
'The root is at index 0. The children of index i sit at 2i + 1 and 2i + 2. A −1 is an empty frame. Read the first level left to right, the second right to left, and keep alternating.',
'Return a list of lists, one per nonempty level. Skip empty frames. An empty tree returns an empty list.',
'The root is 8. The next generation reads 12 then 4. The final row reads 2, 10 and 14.',
'Portrait tree','0 to 15 slots. Labels are 0 to 99 or −1. Every portrait below the root needs a parent.',
[[8,4,12,2,-1,10,14],[1,2,3,4,5,6,7],[],[0],[-1],[3,-1,4,-1,-1,5,6],[1,2,-1,3,-1,-1,-1,4,5],[1,1,1,1],make(15,i=>i+1)],
v=>list(v,-1,99,0,15)&&v.every((x,i)=>!i||x<0||v[(i-1)>>1]>=0),
v=>{const ans=[];for(let i=1;i<=v.length;i*=2){let row=v.slice(i-1,2*i-1).filter(x=>x>=0);if(row.length)ans.push(ans.length%2?row.reverse():row)}return ans},
['Keep a queue of occupied positions.','Gather each generation in order, then reverse just the odd levels.'],
'Use breadth-first traversal to group portraits by level. Process one whole generation before visiting its children.',
'O(n) time and O(n) space.',
`from collections import deque
if not tree or tree[0] == -1:
    return []
q = deque([0])
levels = []
while q:
    row = []
    for _ in range(len(q)):
        i = q.popleft()
        row.append(tree[i])
        for child in (2*i + 1, 2*i + 2):
            if child < len(tree) and tree[child] != -1:
                q.append(child)
    levels.append(row[::-1] if len(levels) % 2 else row)
return levels`);
add('kitchen','The Royal Granary','Medium','Min heap','merge_grain','sacks',
'A court cook pours grain into a brass vessel.',
'Combine sacks of grain with the least work.',
'For the harvest feast at Thanjavur, the royal kitchen needs one great sack of grain. Every time two sacks are combined, the porters lift their entire combined weight.',
'Merge two sacks at a time and put the merged sack back. The cost of each lift is the sum of the two weights.',
'Return the smallest possible sum of all lift costs. A single sack requires no lift.',
'Merge 2 and 3 for 5, then 4 and 5 for 9, then 6 and 9 for 15. The total work is 29.',
'Sack weights','1 to 12 positive integers up to 99.',
[[4,3,2,6],[5],[2,2,2,2],[8,1,2],[1,1,1],[5,3,4,2,8],[99,4],[1,2,4,8,16,32],[6,7,1,8,9,9,2]],
v=>list(v,1,99,1,12),a=>{let v=a.slice(),cost=0;while(v.length>1){v.sort((a,b)=>b-a);const m=v.pop()+v.pop();v.push(m);cost+=m}return cost},
['The sacks merged earliest will be lifted repeatedly.','A min heap gives quick access to the lightest two sacks.'],
'Merge the two lightest sacks and return their sum to the heap. This keeps the heaviest grain out of repeated lifts for as long as possible.',
'O(n log n) time and O(n) space.',
`from heapq import heapify, heappop, heappush
heapify(sacks)
total = 0
while len(sacks) > 1:
    weight = heappop(sacks) + heappop(sacks)
    total += weight
    heappush(sacks, weight)
return total`);
add('festival','The Elephant Parade','Hard','Topological sort','parade','data',
'Elephants in red and gold regalia lead the palace festival.',
'Order the procession while honoring every royal decree.',
'For the Mysuru procession, the marshal numbers the elephants from 0 to n − 1. Each decree says that one elephant must pass the palace gate before another.',
'Given [n, rules], a pair [a, b] means a must precede b. At every step, send the smallest numbered elephant with no outstanding prerequisites.',
'Return the full order, or an empty list if contradictory rules make that impossible.',
'Only 0 and 1 are ready at first. After 0 and 1 pass, 2 and 3 become ready. Elephant 4 follows both.',
'[elephants, rules]','1 to 8 elephants and up to 12 distinct ordered pairs of different valid labels.',
[[5,[[0,2],[1,2],[1,3],[2,4],[3,4]]],[2,[[0,1],[1,0]]],[3,[]],[1,[]],[4,[[2,1],[1,0]]],[5,[[3,2],[2,3],[1,0]]],[4,[[0,3],[3,1],[1,2]]],[6,[[4,1],[0,2],[2,3],[1,5],[3,5]]]],
v=>network(v,false),
([n,e])=>{let out=[];while(out.length<n){let j=make(n,i=>i).find(i=>!out.includes(i)&&e.every(([a,b])=>b!==i||out.includes(a)));if(j===undefined)return [];out.push(j)}return out},
['Count how many unfulfilled rules point to each elephant.','A min heap breaks ties. If the heap empties early, a cycle remains.'],
'Kahn’s algorithm removes each ready elephant and decrements its successors’ incoming counts. A min heap always gives the smallest ready label.',
'O(E + V log V) time and O(V + E) space.',
`from heapq import heapify, heappop, heappush
n, rules = data
after = [[] for _ in range(n)]
need = [0] * n
for a, b in rules:
    after[a].append(b)
    need[b] += 1
ready = [i for i in range(n) if need[i] == 0]
heapify(ready)
order = []
while ready:
    a = heappop(ready)
    order.append(a)
    for b in after[a]:
        need[b] -= 1
        if need[b] == 0:
            heappush(ready, b)
return order if len(order) == n else []`);
add('seals','The Unpaired Seal','Easy','Bitwise XOR','lone_seal','seals',
'A court scribe holds a red seal over bound scrolls.',
'Identify the one wax seal without a twin.',
'The palace archive at Orchha keeps two impressions of every royal seal. At dawn the scribe finds one impression missing and must identify the unmatched seal.',
'Every integer occurs exactly twice except one, which occurs once. Find that single value using constant extra space.',
'Return the seal number itself. The value 0 is a valid seal.',
'The two 12s and the two 7s cancel. Seal 5 is left without a twin.',
'Seal numbers','1 to 23 integers between 0 and 255. Exactly one appears once and all others twice.',
[[12,7,5,12,7],[0],[9,0,9],[8,1,1],[2,3,2,4,3],[255,1,0,0,1],[5,6,7,8,8,6,5],[2,4,2,4,10,10,7]],
v=>list(v,0,255,1,23)&&v.filter(x=>v.indexOf(x)===v.lastIndexOf(x)).length===1&&v.every(x=>v.filter(y=>x===y).length<=2),
v=>v.find(x=>v.indexOf(x)===v.lastIndexOf(x)),
['What bitwise operation makes two equal numbers cancel?','Start at zero. Apply ^ to each impression in order.'],
'A number XOR itself is zero, and XOR with zero keeps the number unchanged. Because order does not matter, all the pairs cancel.',
'O(n) time and O(1) extra space.',
`result = 0
for seal in seals:
    result ^= seal
return result`);
})();
