'use strict';
const tasks=[
{
 id:'ranis',title:'N Ranis',level:'Hard',topic:'Backtracking',image:'rani',fn:'n_ranis',arg:'n',
 art:'A Rani in a lapis veil offers leaves to a spotted deer.',
 tagline:'Seat the Ranis so no two can attack each other.',
 story:'The royal courtyard has N rows of chhatris, with N seats in each row. The queen asks you to find every way her court can sit in peace.',
 task:'Place N Ranis on an N × N board. No two may share a row, column, or diagonal. Return every distinct safe layout in any order.',
 format:'Each layout is a list of column numbers, one per row from top to bottom. Count columns from 1 at the left. Return an empty list if no layout exists.',
 example:'[2, 4, 1, 3] puts the first Rani in column 2, the second in column 4, and so on. Its mirror is the only other layout for N = 4.',
 constraint:'One integer, 1 ≤ n ≤ 9.',input:'Board size',samples:[4,1,3],tests:[4,1,2,3,5,6,7,8,9],
 hints:['Place exactly one Rani per row. When a row has no safe seat, undo the previous placement.','Track columns and both diagonals. Squares on one diagonal share row − column. On the other they share row + column.','When the path has n entries, append a copy to your results before backtracking.'],
 note:'Try columns from left to right, tracking the columns and diagonals already occupied. Undo each choice when its branch ends. Copy each completed layout so later changes leave it intact.',
 cost:'Up to O(n!) search states, with O(n) auxiliary space apart from the output.',
 starter:`def n_ranis(n):
    """Return all safe layouts using 1-based columns."""
    layouts = []

    # Place one Rani per row.

    return layouts
`,
 solution:`def n_ranis(n):
    layouts = []
    used, down, up = set(), set(), set()
    path = []

    def visit(row):
        if row == n:
            layouts.append(path.copy())
            return
        for col in range(1, n + 1):
            if (col in used or row - col in down
                    or row + col in up):
                continue
            used.add(col)
            down.add(row - col)
            up.add(row + col)
            path.append(col)
            visit(row + 1)
            path.pop()
            used.remove(col)
            down.remove(row - col)
            up.remove(row + col)

    visit(0)
    return layouts
`},
{
 id:'watchtowers',title:'Vijayanagara Watchtowers',level:'Medium',topic:'Monotonic stack',image:'ridge',fn:'signal_reach',arg:'heights',
 art:'Golden stone towers with signal fires along the Tungabhadra River.',
 tagline:'Find how far each signal fire can reach along the river.',
 story:'A chain of stone watchtowers guards the Tungabhadra. Each keeper sends a signal to the right, but a taller tower blocks the flame.',
 task:'For each tower, count the towers to its right before the first strictly taller tower. Exclude the blocker. Equal heights let the signal pass.',
 format:'Return one count per input height, in the original order. If there is no blocker, count every remaining tower to the right.',
 example:'The first tower of height 5 reaches heights 3, 5 and 2. It stops before 7, so the first count is 3.',
 constraint:'1 to 1,000 positive integer heights, each at most 1,000,000.',input:'Heights from left to right',samples:[[5,3,5,2,7,4],[4,4,4],[1,2,3]],
 tests:[[5,3,5,2,7,4],[4,4,4],[1,2,3],[7],[5,4,3,2,1],[2,1,2,3,2],[7,3,5,5,4,6,8,6],[1,99,100,99,2],Array.from({length:200},(_,i)=>(i*17)%37+1)],
 hints:['Find the index of the next strictly greater height to the right.','Scan right to left. Store indices on a stack and remove every height at or below the current one.','The top is now the nearest blocker. Subtract the current index and one from the blocker index.'],
 note:'Scan from right to left. Pop indices while the tower on top is no taller than the current one. The first index left on the stack is the nearest blocker. Each index is pushed once and popped at most once.',
 cost:'O(n) time and O(n) space.',
 starter:`def signal_reach(heights):
    """Return the number of towers each signal reaches."""
    counts = [0] * len(heights)

    # Stop just before a strictly taller tower.

    return counts
`,
 solution:`def signal_reach(heights):
    n = len(heights)
    counts = [0] * n
    stack = []

    for i in range(n - 1, -1, -1):
        while stack and heights[stack[-1]] <= heights[i]:
            stack.pop()
        stop = stack[-1] if stack else n
        counts[i] = stop - i - 1
        stack.append(i)

    return counts
`},
{
 id:'rangoli',title:'Rangoli Rotation',level:'Easy',topic:'Matrices',image:'rangoli',fn:'rotate',arg:'grid',
 art:'A woman arranges marigold petals in a garden rangoli.',
 tagline:'Turn a floral pattern one quarter turn clockwise.',
 story:'The palace garden’s rangoli faces the wrong entrance. A quarter turn will align the flowers with the procession.',
 task:'Rotate a square grid of flowers 90° clockwise. Each integer identifies a flower. Keep every flower and preserve its value.',
 format:'Return a list of rows representing the rotated grid. The top row becomes the rightmost column, in the same order.',
 constraint:'A square grid with 1 to 20 rows. Use integers from 0 through 99.',
 example:'The first row [1, 2, 3] becomes the new rightmost column, read from top to bottom.',
 input:'Flower grid',samples:[[[1,2,3],[4,5,6],[7,8,9]],[[1,2],[3,4]],[[7]]],
 tests:[[[1,2,3],[4,5,6],[7,8,9]],[[1,2],[3,4]],[[7]],[[0,1],[0,1]],[[9,9,8],[5,1,0],[0,5,2]],Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>5*i+j)),Array.from({length:12},(_,i)=>Array.from({length:12},(_,j)=>(3*i+8*j)%71))],
 hints:['Watch the top-left flower. It moves to the top-right corner.','A flower at (row, column) moves to (column, n − 1 − row) with zero-based indices.','Reverse the row order, then transpose with zip(*rows). Convert tuples back to lists.'],
 note:'Reverse the rows to put the bottom row first. Zip the rows together so each old column becomes a new row. Copy each tuple into a list.',
 cost:'O(n²) time and O(n²) space for the new grid.',
 starter:`def rotate(grid):
    """Return a new grid rotated 90 degrees clockwise."""
    rows = []

    # Build the rotated rows here.

    return rows
`,
 solution:`def rotate(grid):
    rows = grid[::-1]
    return [list(column) for column in zip(*rows)]
` }
];
const playgroundDefault=`# The two safe layouts for four Ranis
layouts = [[2, 4, 1, 3], [3, 1, 4, 2]]

for layout in layouts:
    for col in layout:
        print(" ".join("Q" if i == col else "."
                       for i in range(1, 5)))
    print()
`;
function validInput(t,v){
 if(t.valid)return t.valid(v);
 const array=Array.isArray, number=(i,min,max)=> Number.isInteger(i)&&i>=min&&i<=max;
 if(t.id==='ranis')return number(v,1,9);
 if(t.id==='watchtowers')return array(v)&&number(v.length,1,1000)&&v.every(x=>number(x,1,1000000));
 return array(v)&&number(v.length,1,20)&&v.every(row=>array(row)&&row.length===v.length&&row.every(n=>number(n,0,99)));
}
const boards=new Map();
function layouts(n){
 if(boards.has(n))return boards.get(n);
 const found=[],path=[];
 function search(r){
   if(r===n){found.push(path.slice());return}
   for(let c=1;c<=n;c++){
     if(path.some((p,k)=>c===p||Math.abs(c-p)===r-k))continue;
     path.push(c);search(r+1);path.pop();
   }
 }
 search(0);boards.set(n,found);return found;
}
function answer(t,v){
 if(t.key)return t.key(v);
 if(t.id==='ranis')return layouts(v);
 if(t.id==='rangoli')return v.map((_,i)=>v.map((_,r)=>v[v.length-1-r][i]));
 return v.map((h,i)=>{let j=i+1;while(j<v.length&&v[j]<=h)j++;return j-i-1});
}
function matches(t,result,expected){
 if(t.id!=='ranis')return JSON.stringify(result)===JSON.stringify(expected);
 if(!Array.isArray(result)||result.length!==expected.length)return false;
 return JSON.stringify(result.map(v=>JSON.stringify(v)).sort())===JSON.stringify(expected.map(v=>JSON.stringify(v)).sort());
}
