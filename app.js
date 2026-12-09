(async function () {
  var parts = ["app.part1.js", "app.part2.js", "app.part3.js", "app.part4.js", "app.part5.js"];
  var code = "";
  for (var i = 0; i < parts.length; i++) {
    var r = await fetch(parts[i], { cache: "force-cache" });
    code += await r.text();
  }
  var s = document.createElement("script");
  s.textContent = code;
  document.body.appendChild(s);
})();
