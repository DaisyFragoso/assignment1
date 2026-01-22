let isMouseDown = false;

var VERTEX_SHADER =
  'attribute vec4 a_Position;\n' +
  'uniform float u_Size;\n' +  // 
  'void main() {\n' +
  '  gl_Position = a_Position;\n' +
  '  gl_PointSize = u_Size;\n' +
  '}\n';

// Fragment shader program
var FRAGMENT_SHADER =
  'precision mediump float;\n' +
  'uniform vec4 u_FragColor;\n' +
  'void main() {\n' +
  '  gl_FragColor = u_FragColor;\n' +
  '}\n';

let gl;
let a_Position;
let u_FragColor;
let g_shapeSize = 10;
let g_selectedType = 'triangle';
let g_segments = 10;
let g_color = [0.678, 0.847, 0.902, 1.0];  // light Blue color starter

//undo and redo buttons 
var redo_points = [];
var redo_colors = [];
var redo_sizes = [];
var redo_types = [];
var redo_segCounts = [];

//added 
let u_Size;

function main() {
    let canvas = document.getElementById("webgl");

    gl = getWebGLContext(canvas);
    if (!gl) {
        console.log("Failed to get WebGL context.");
        return;
    }

  // Initialize shaders
    if (!initShaders(gl, VERTEX_SHADER, FRAGMENT_SHADER)) {
        console.log("Failed to initialize shaders.");
        return;
    }

    //added to get the uniform location
    u_Size = gl.getUniformLocation(gl.program, 'u_Size');


    // Gets the storage location of a_Position
    a_Position = gl.getAttribLocation(gl.program, "a_Position");
    if (a_Position < 0) {
        console.log('Failed to get the storage location of a_Position');
        return;
      }

    // Gets the storage location of u_FragColor
    u_FragColor = gl.getUniformLocation(gl.program, 'u_FragColor');
    if (!u_FragColor) {
        console.log('Failed to get the storage location of u_FragColor');
        return;
      }

    //window listener 
    window.addEventListener('mouseup', () => { isMouseDown = false; });
    canvas.addEventListener('mouseleave', () => { isMouseDown = false; });



    /////ADDED --  // Register function (event handler) to be called on a mouse press
    canvas.onmousedown = function(ev) {
        isMouseDown = true;
        click(ev, gl, canvas, a_Position, u_FragColor);
    };
    canvas.onmouseup = function(ev) {
        isMouseDown = false;
    };
    canvas.onmousemove = function(ev) {
        if (isMouseDown) {
            click(ev, gl, canvas, a_Position, u_FragColor);
        }
    };


    gl.clearColor(0.0, 0.0, 0.0, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    drawStrawberry(gl, a_Position, u_FragColor);
}

var g_points = [];  // The array for the position of a mouse press
var g_colors = [];  // The array to store the color of a point
var g_sizes = [];
var g_types = [];
var g_segCounts = [];

function click(ev, gl, canvas, a_Position, u_FragColor) {
    var x = ev.clientX; // x coordinate of a mouse pointer
    var y = ev.clientY; // y coordinate of a mouse pointer
    var rect = ev.target.getBoundingClientRect();

    redo_points = [];
    redo_colors = [];
    redo_sizes = [];
    redo_types = [];
    redo_segCounts = [];

    x = ((x - rect.left) - canvas.width/2)/(canvas.width/2);
    y = (canvas.height/2 - (y - rect.top))/(canvas.height/2);

    // Store the coordinates to g_points array
    g_points.push([x, y]);
    // Store the coordinates to g_points array
    g_colors.push([...g_color]); 
    // Store size 
    g_sizes.push(g_shapeSize);
    //stores shape type
    g_types.push(g_selectedType);
    //stores segment count
    g_segCounts.push(g_segments);
   
    // Clear <canvas>
    gl.clear(gl.COLOR_BUFFER_BIT);
  renderAll(gl, a_Position, u_FragColor);

}

function renderAll(gl, a_Position, u_FragColor) {
  gl.clear(gl.COLOR_BUFFER_BIT);

  for (let i = 0; i < g_points.length; i++) {
    const xy = g_points[i];
    const rgba = g_colors[i];
    const size = g_sizes[i];
    const type = g_types[i];
    const segs = g_segCounts[i];

    if (type === 'triangle') {
      drawTriangle(gl, a_Position, u_FragColor, xy[0], xy[1], rgba, size);
    } else if (type === 'square') {
      drawSquare(gl, a_Position, u_FragColor, xy[0], xy[1], rgba, size);
    } else if (type === 'circle') {
      drawCircle(gl, a_Position, u_FragColor, xy[0], xy[1], rgba, size, segs);
    }
  }
}

function handleUndo() {
  if (g_points.length === 0) return;

  // it moves last item from main arrays -> redo arrays
  redo_points.push(g_points.pop());
  redo_colors.push(g_colors.pop());
  redo_sizes.push(g_sizes.pop());
  redo_types.push(g_types.pop());
  redo_segCounts.push(g_segCounts.pop());

  renderAll(gl, a_Position, u_FragColor);
}

function handleRedo() {
  if (redo_points.length === 0) return;

  // it moves last item from redo arrays -> main arrays
  g_points.push(redo_points.pop());
  g_colors.push(redo_colors.pop());
  g_sizes.push(redo_sizes.pop());
  g_types.push(redo_types.pop());
  g_segCounts.push(redo_segCounts.pop());

  renderAll(gl, a_Position, u_FragColor);
}
 
// handle clear canvas button
function handleClearEvent() {
    g_points = [];
    g_colors = [];
    g_sizes = [];
    g_types = [];
    g_segCounts = [];

    redo_points = [];
    redo_colors = [];
    redo_sizes = [];
    redo_types = [];
    redo_segCounts = [];

    renderAll(gl, a_Position, u_FragColor);
}

// drawing mode handlers
function handleTriangles() {
    g_selectedType = 'triangle';
}

function handleSquares() {
    g_selectedType = 'square';
}

function handleCircles() {
    g_selectedType = 'circle';
}

// Color sliders
function handleRed(val) {
    g_color[0] = val / 255.0;

}

function handleGreen(val) {
    g_color[1] = val / 255.0;
}

function handleBlue(val) {
    g_color[2] = val / 255.0;
}

// Size slider
function handleShapeSize(val) {
    g_shapeSize = parseInt(val);
}

// circle segment count slider
function handleSegmentCount(val) {
    const t = parseInt(val, 10);
  g_segments = 3 + Math.floor((t / 255) * 57);

}

// function for drawing a triangle
function drawTriangle(gl, a_Position, u_FragColor, x, y, rgba, size) {
  let d = size * 0.002; //  size of triangle
  let vertices = new Float32Array([
    x, y + d,
    x - d, y - d,
    x + d, y - d,
  ]);

  let vertexBuffer = gl.createBuffer();
  if (!vertexBuffer) {
    console.log('Failed to create buffer');
    return;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  gl.vertexAttribPointer(a_Position, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(a_Position);

  gl.uniform4f(u_FragColor, rgba[0], rgba[1], rgba[2], rgba[3]);

  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
  
  // Function for drawing a square shape
function drawSquare(gl, a_Position, u_FragColor, x, y, rgba, size) {
  var s = size * 0.002;  //size of square

  const cx = x, cy = y;
  const tl = [x - s, y + s];
  const tr = [x + s, y + s];
  const br = [x + s, y - s];
  const bl = [x - s, y - s];

  const squareVerts = new Float32Array([
    cx, cy,  tl[0], tl[1],  tr[0], tr[1],  // top
    cx, cy,  tr[0], tr[1],  br[0], br[1],  // right
    cx, cy,  br[0], br[1],  bl[0], bl[1],  // bottom
    cx, cy,  bl[0], bl[1],  tl[0], tl[1],  // left
  ]);

  const vertexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, squareVerts, gl.STATIC_DRAW);

  gl.vertexAttribPointer(a_Position, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(a_Position);

  gl.uniform4f(u_FragColor, rgba[0], rgba[1], rgba[2], rgba[3]);

  // 4 triangles => 12 vertices
  gl.drawArrays(gl.TRIANGLES, 0, 12);
}

  
// Function to draw a circle
function drawCircle(gl, a_Position, u_FragColor, x, y, rgba, size, segCount) {
  var radius = size * 0.002;  // Adjust circle radius based on shape size slider
  const seg = Math.max(3, segCount); 

  const verts = [x, y]; // center
  for (let i = 0; i <= seg; i++) {
    const angle = (i / seg) * (2 * Math.PI);
    verts.push(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
  }

  const circleVerts = new Float32Array(verts);

  const vertexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, circleVerts, gl.STATIC_DRAW);

  gl.vertexAttribPointer(a_Position, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(a_Position);

  gl.uniform4f(u_FragColor, rgba[0], rgba[1], rgba[2], rgba[3]);

  gl.drawArrays(gl.TRIANGLE_FAN, 0, circleVerts.length / 2);
}

// draw triangles with different vertices
function drawTriangleVerts(gl, a_Position, u_FragColor, verts, rgba) {
  const vertices = new Float32Array([
    verts[0][0], verts[0][1],
    verts[1][0], verts[1][1],
    verts[2][0], verts[2][1],
  ]);

  const vertexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  gl.vertexAttribPointer(a_Position, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(a_Position);

  gl.uniform4f(
    u_FragColor,
    rgba[0], rgba[1], rgba[2], rgba[3]
  );

  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

//strawberry shape 
function drawStrawberry(gl, a_Position, u_FragColor) {
  // Colors
  const RED1   = [0.90, 0.12, 0.18, 1.0];
  const GREEN1 = [0.10, 0.75, 0.25, 1.0];
  const GREEN2 = [0.05, 0.55, 0.18, 1.0];
  const SEED   = [1.00, 0.95, 0.65, 1.0];
  const BROWN = [0.36, 0.20, 0.09, 1.0]

  // Helper: draw one triangle from 3 points
  function tri(ax, ay, bx, by, cx, cy, col) {
    drawTriangleVerts(gl, a_Position, u_FragColor, [[ax, ay],[bx, by],[cx, cy]], col);
  }

  // Clear background (optional)
  gl.clear(gl.COLOR_BUFFER_BIT);

  // strawberry
  // = 1
  tri(0, -1, 0, -0.25, -0.75, -0.25, RED1);
  // = 2
  tri(0, -1, 0, -0.25, 0.75, -0.25, RED1);
  //3
  tri(-0.75, 0, -0.75, -0.25, -0.50, -0.25, RED1);
  //4
  tri(-0.75, 0, -0.50, 0.0, -0.50, -0.25, RED1);
  //5
  tri(-0.25, 0, -0.50, 0.0, -0.50, -0.25, BROWN);
  //6
  tri(-0.25, 0, -0.25, -0.25, -0.50, -0.25, BROWN);
  //7
  tri(-0.25, 0, -0.25, -0.25, 0.0, -0.25, RED1);
  //8
  tri(-0.25, 0, 0, 0, 0, -0.25, RED1);
  //9
  tri(0.25, 0, 0, 0, 0, -0.25, RED1);
  //10
  tri(0.25, 0, 0.25, -0.25, 0.0, -0.25, RED1);
  //11
  tri(0.25, 0, 0.25, -0.25, 0.50, -0.25, BROWN);
  //12
  tri(0.25, 0, 0.50, 0.0, 0.50, -0.25, BROWN);
  // 13 
  tri(0.75, 0, 0.50, 0.0, 0.50, -0.25, RED1);
  // 14
  tri(0.75, 0, 0.75, -0.25, 0.50, -0.25, RED1);
  //15
  tri(-0.75, 0, -0.75, 0.125, -0.625, 0.125, RED1);
  //16
  tri(-0.75, 0, -0.625, 0, -0.625, 0.125, RED1);
  //17
  tri(-0.5, 0.125, -0.625, 0, -0.625, 0.125, RED1);
  //18
  tri(-0.5, 0.125, -0.625, 0, -0.5, 0, RED1);
  //19
  tri(-0.25, 0.25, -0.5, 0.25, -0.5, 0, RED1);
  //20
  tri(-0.25, 0.25, -0.25, 0, -0.5, 0, RED1);
  //21
  tri(-0.25, 0.25, -0.25, 0, 0, 0.25, RED1);
  //22
  tri(-0.25, 0, 0, 0.25, 0.25, 0, RED1);
  //24
  tri(0.25, 0.25, 0.25, 0, 0, 0.25, RED1);
  //25
  tri(0.25, 0.25, 0.25, 0, 0.5, 0, RED1);
  //26
  tri(0.25, 0.25, 0.5, 0.25, 0.5, 0, RED1);
  //27
  tri(0.5, 0.125, 0.625, 0, 0.5, 0, RED1);
  //28
  tri(0.5, 0.125, 0.625, 0, 0.625, 0.125, RED1);
  //29
  tri(0.75, 0, 0.625, 0, 0.625, 0.125, RED1);
  //30
  tri(0.75, 0, 0.75, 0.125, 0.625, 0.125, RED1);
  //23
  tri(-0.75, 0.125, -0.5, 0.125, -0.5, 0.375, RED1);
  //31          
  tri(0.75, 0.125, 0.5, 0.125, 0.5, 0.375, RED1);
  //32
  tri(0.5, 0.25, 0.5, 0.375, 0.375, 0.25, RED1);
  //33
  tri(-0.5, 0.25, -0.5, 0.375, -0.375, 0.25, RED1);
  //34
  tri(-0.375, 0.25, -0.125, 0.25, -0.125, 0.5, RED1);
  //35
  tri(0.375, 0.25, 0.125, 0.25, 0.125, 0.5, RED1);
  //36
  tri(-0.5, 0.375, -0.375, 0.25 , -0.375, 0.5, GREEN2);
  //37
  tri(-0.125, 0.5, -0.375, 0.25 , -0.375, 0.5, GREEN2);
  //38
  tri(-0.125, 0.5, -0.125, 0.25 , 0.125, 0.25, GREEN2);
  //39
  tri(-0.125, 0.5, 0.125, 0.5 , 0.125, 0.25, GREEN2);
  //40
  tri(0.125, 0.5, 0.375, 0.25 , 0.375, 0.5, GREEN2);
  //41
  tri(0.5, 0.375, 0.375, 0.25 , 0.375, 0.5, GREEN2);
  //stem green 42
  tri(-0.5, 0.625, -0.375, 0.75 , -0.375, 0.5, GREEN1);
  //43
  tri(0.375, 0.5, -0.375, 0.75 , -0.375, 0.5, GREEN1);
  //44
  tri(-0.375, 0.75, 0.375, 0.75 , 0.375, 0.5, GREEN1);
  //45
  tri(0.5, 0.625, 0.375, 0.75 , 0.375, 0.5, GREEN1);
  //46
  tri(-0.125, 0.875, -0.125, 0.75 , 0.125, 0.75, GREEN1);
  //47
  tri(-0.125, 0.875, 0.125, 0.875 , 0.125, 0.75, GREEN1);

  //initial 
  // D
  tri(-0.25, 0.75, -0.125, 0.625 , -0.25, 0.5, GREEN2);
  tri(-0.22, 0.68, -0.165, 0.625 , -0.22, 0.57, GREEN1);

  //F
  tri(0, 0.5, 0, 0.75, 0.0625, 0.75, GREEN2);
  tri(0, 0.6575, 0, 0.75, 0.1725, 0.75, GREEN2);
  tri(0, 0.6875, 0, 0.625, 0.130, 0.625, GREEN2);





  // -SEEDS helper
function seedAt(sx, sy, scale) {
    const s = scale;
    tri(sx, sy + s,  sx - s, sy - s,  sx + s, sy - s, SEED);
  }

  // for random  larger and smaller look
  const S1 = 0.028;
  const S2 = 0.022;

  // Top row
  seedAt(-0.45, 0.22, S2);
  seedAt(-0.20, 0.20, S1);
  seedAt( 0.05, 0.22, S2);
  seedAt( 0.30, 0.23, S1);
  seedAt( 0.50, 0.20, S2);

  // upper-mid row
  seedAt(-0.55, 0.05, S1);
  seedAt(-0.30, 0.08, S2);
  seedAt(-0.05, 0.10, S1);
  seedAt( 0.20, 0.08, S2);
  seedAt( 0.45, 0.05, S1);

  // mid row
  // seedAt(-0.45, -0.10, S2);
  seedAt(-0.20, -0.12, S1);
  seedAt( 0.05, -0.14, S2);
  // seedAt( 0.30, -0.12, S1);

  // lower-mid row
  seedAt(-0.35, -0.32, S1);
  seedAt(-0.10, -0.30, S2);
  seedAt( 0.15, -0.32, S1);
  seedAt( 0.30, -0.35, S1);

  // bottom row 
  seedAt(-0.18, -0.52, S2);
  seedAt( 0.00, -0.55, S1);
  seedAt( 0.18, -0.52, S2);

  // last row 
  seedAt(-0.15, -0.70, S2);
  seedAt( 0.00, -0.72, S1);
  seedAt( 0.15, -0.76, S2);
}
