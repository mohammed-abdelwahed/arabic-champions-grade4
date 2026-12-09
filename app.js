(function () {
  var parts = ["app.part1.js", "app.part2.js", "app.part3.js", "app.part4.js", "app.part5.js"];
  var code = "";
  for (var i = 0; i < parts.length; i++) {
    var x = new XMLHttpRequest();
    x.open("GET", parts[i], false);
    x.send(null);
    var t = x.responseText;
    if (i < parts.length - 1 && t.charCodeAt(t.length - 1) === 10) t = t.slice(0, -1);
    code += t;
  }
  (0, eval)(code);
})();
