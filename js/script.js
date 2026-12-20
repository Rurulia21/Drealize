// 文章はすべてHTML側に書いてあります。このファイルは「動き」だけを担当します。

document.addEventListener("click", function (e) {
  // 商品一覧の横スクロール（▶ボタン）
  var next = e.target.closest("button[data-target]");
  if (next) {
    var list = document.getElementById(next.dataset.target);
    if (list) list.scrollBy({ left: (list.firstElementChild.getBoundingClientRect().width + 16) * Number(next.dataset.direction || 1) });
  }

  // 商品詳細：サムネイルを押すとメイン表示（画像／動画）を切り替え
  var thumb = e.target.closest(".thumbs button");
  if (thumb) showGalleryItem(thumb);
});

// サムネイルの data 属性
//   data-type="image"（省略可）… data-src の画像を表示（data-src が無ければサムネイル画像自体を表示）
//   data-type="video"          … data-src の動画を表示して再生
function showGalleryItem(thumb) {
  var image = document.getElementById("main-image");
  var video = document.getElementById("main-video");
  var isVideo = thumb.dataset.type === "video";

  // 動画用の要素やファイル指定が無い場合は何もしない（エラー防止）
  if (isVideo && (!video || !thumb.dataset.src)) return;

  // 選択状態（aria-current）を更新
  document.querySelectorAll(".thumbs button").forEach(function (b) {
    b.removeAttribute("aria-current");
  });
  thumb.setAttribute("aria-current", "true");

  if (isVideo) {
    // 動画は選択された時点で初めて読み込む（初期表示では通信しない）
    if (video.getAttribute("src") !== thumb.dataset.src) {
      video.setAttribute("src", thumb.dataset.src);
    }
    if (image) image.hidden = true;
    video.hidden = false;
    try { video.currentTime = 0; } catch (err) {}   // 毎回冒頭から
    var playing = video.play();                      // 自動再生（無音）
    if (playing && playing.catch) playing.catch(function () {}); // 失敗時は標準コントロールで手動再生
  } else {
    if (video) {
      video.pause();
      video.hidden = true;
    }
    if (image) {
      var thumbImg = thumb.querySelector("img");
      image.hidden = false;
      image.src = thumb.dataset.src || (thumbImg ? thumbImg.src : image.src);
      if (thumbImg) image.alt = thumbImg.alt;
    }
  }
}

// トップバナー：インジケーター（ドット）と自動切り替え
(function () {
  var track = document.getElementById("hero");
  var dotsBox = document.getElementById("hero-dots");
  if (!track || !dotsBox) return;
  var slides = Array.prototype.slice.call(track.children);
  if (slides.length < 2) return;

  function offsetOf(slide) {
    var t = track.getBoundingClientRect(), s = slide.getBoundingClientRect();
    return track.scrollLeft + (s.left - t.left) - (t.width - s.width) / 2;
  }
  function currentIndex() {
    var center = track.scrollLeft + track.clientWidth / 2, best = 0, gap = Infinity;
    slides.forEach(function (sl, i) {
      var mid = offsetOf(sl) + track.clientWidth / 2;
      var d = Math.abs(mid - center);
      if (d < gap) { gap = d; best = i; }
    });
    return best;
  }
  function goTo(i) { track.scrollTo({ left: offsetOf(slides[i]), behavior: "smooth" }); }

  document.querySelectorAll("button[data-hero]").forEach(function(b){b.addEventListener("click",function(){goTo((currentIndex()+Number(b.dataset.hero)+slides.length)%slides.length);});});
  var dots = slides.map(function (sl, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", (i + 1) + "枚目のバナー");
    b.addEventListener("click", function () { goTo(i); });
    dotsBox.appendChild(b);
    return b;
  });
  function updateDots() {
    var cur = currentIndex();
    dots.forEach(function (b, i) {
      if (i === cur) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
  }
  track.addEventListener("scroll", function () { window.requestAnimationFrame(updateDots); }, { passive: true });
  updateDots();

  // 自動切り替え（5秒ごと／操作中・タブ非表示・動きを減らす設定のときは止める）
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  var paused = false;
  ["mouseenter", "focusin", "touchstart"].forEach(function (ev) {
    track.addEventListener(ev, function () { paused = true; }, { passive: true });
  });
  ["mouseleave", "focusout", "touchend"].forEach(function (ev) {
    track.addEventListener(ev, function () { paused = false; }, { passive: true });
  });
  setInterval(function () {
    if (paused || document.hidden) return;
    goTo((currentIndex() + 1) % slides.length);
  }, 5000);
})();

const offers = {"used-06": {"id": "06", "price": "¥49,000", "was": "新品価格 ¥59,800", "condition": "Aランク｜使用 3か月", "type": "used"}, "used-03": {"id": "03", "price": "¥21,500", "was": "新品価格 ¥29,800", "condition": "Bランク｜使用 1年", "type": "used"}, "used-14": {"id": "14", "price": "¥15,800", "was": "新品価格 ¥19,800", "condition": "Aランク｜使用 4か月", "type": "used"}, "used-09": {"id": "09", "price": "¥94,700", "was": "新品価格 ¥128,000", "condition": "Bランク｜使用 8か月", "type": "used"}, "used-13": {"id": "13", "price": "¥253,300", "was": "新品価格 ¥298,000", "condition": "Aランク｜使用 6か月", "type": "used"}, "used-01": {"id": "01", "price": "¥13,900", "was": "新品価格 ¥19,800", "condition": "Cランク｜使用 2年", "type": "used"}, "sale-01": {"id": "01", "price": "¥17,800", "was": "通常価格 ¥19,800", "condition": "10%OFF", "type": "sale"}, "sale-02": {"id": "02", "price": "¥10,900", "was": "通常価格 ¥12,800", "condition": "15%OFF", "type": "sale"}, "sale-04": {"id": "04", "price": "¥71,800", "was": "通常価格 ¥79,800", "condition": "10%OFF", "type": "sale"}, "sale-06": {"id": "06", "price": "¥50,800", "was": "通常価格 ¥59,800", "condition": "15%OFF", "type": "sale"}, "sale-08": {"id": "08", "price": "¥39,800", "was": "通常価格 ¥49,800", "condition": "20%OFF", "type": "sale"}, "sale-09": {"id": "09", "price": "¥108,800", "was": "通常価格 ¥128,000", "condition": "15%OFF", "type": "sale"}, "sale-10": {"id": "10", "price": "¥35,800", "was": "通常価格 ¥39,800", "condition": "10%OFF", "type": "sale"}, "sale-14": {"id": "14", "price": "¥15,800", "was": "通常価格 ¥19,800", "condition": "20%OFF", "type": "sale"}};
(function(){const id=location.pathname.match(/item-(\d+)\.html$/);const o=offers[new URLSearchParams(location.search).get('offer')];const p=document.querySelector('.price');if(id&&o&&o.id===id[1]&&p){p.firstChild.textContent=o.price;p.classList.toggle('is-sale',o.type==='sale');const n=document.createElement('div');n.className='offer-note';n.textContent=(o.type==='used'?'中古商品（画像は新品時の参考画像）':'Dream Day 対象商品')+' ／ '+o.was+' ／ '+o.condition;p.append(n);}})();
document.querySelectorAll('.cards').forEach(function(list){const buttons=document.querySelectorAll('button[data-target="'+list.id+'"]');function update(){buttons.forEach(function(b){b.hidden=b.dataset.direction==='-1'?list.scrollLeft<2:list.scrollLeft+list.clientWidth>=list.scrollWidth-2;});}list.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();});
