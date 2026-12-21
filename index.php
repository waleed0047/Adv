<?php
// Minimal landing page: display a single welcome heading.
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Welcome</title>
  <style>
    * { box-sizing: border-box; }
    html, body { height: 100%; margin: 0; }
    body {
      display: grid;
      place-items: center;
      background: #fff;
      color: #111;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    h1 { margin: 0; font-size: clamp(3rem, 12vw, 7rem); font-weight: 600; letter-spacing: -0.06em; }
  </style>
</head>
<body>
  <main><h1>Welcome</h1></main>
</body>
</html>
