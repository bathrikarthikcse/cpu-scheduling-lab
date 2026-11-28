"use strict";
/* Chart colours and sample workloads. Each preset row = [arrival, burst, priority]. */
const colors=["#71c8ff","#66dfb4","#ffcd78","#c2a3ff","#ff8f9d","#7edbe7","#f3a2dc","#a5df77","#ffa66b","#8db3ff"];
const presets={
 mixed:[[0,6,3],[1,3,1],[2,8,4],[3,2,2]],
 short:[[0,12,4],[0,2,2],[0,1,1],[0,4,3]],
 staggered:[[0,6,2],[2,4,1],[5,2,3],[8,3,2]],
 priority:[[0,4,4],[0,5,1],[0,2,3],[0,3,2]],
 same:[[0,4,3],[0,5,2],[0,4,1],[0,5,4]]
};
