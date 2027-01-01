---
layout: page
title: ギャラリー
permalink: /gallery/
body_class: gallery-page
---

<script defer src="{{ '/assets/js/gallery-scenes.js' | relative_url }}" data-emblem="{{ '/assets/images/site/icons/world-emblem.svg' | relative_url }}"></script>
<p class="lead">画像をクリックするとモーダルで拡大表示されます。</p>

<div class="gallery-toolbar" data-gallery-toolbar>
  <div class="gallery-toggle" role="group" aria-label="ギャラリー表示切り替え">
    <button class="gallery-toggle-button" type="button" data-gallery-view="cards" aria-pressed="true">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 14h16M8 17.5h6"/></svg>カード
    </button>
    <button class="gallery-toggle-button" type="button" data-gallery-view="photos" aria-pressed="false">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="2"/><circle cx="8" cy="9" r="1.6"/><path d="m3 18 5-5 3 3 5-6 5 6"/></svg>写真
    </button>
    <button class="gallery-toggle-button" type="button" data-gallery-view="show" aria-pressed="false">
      <span class="show-entry"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3Q11 11 19 12Q11 13 10 21Q9 13 1 12Q9 11 10 3ZM19 2v6m-3-3h6m-2 11v5m-2.5-2.5h5"/></svg>演出</span>
      <span class="show-auto"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="play" d="M6 3L20 12 6 21Z"/><path class="pause" d="M8 5V19M16 5V19" stroke-width="4"/></svg>自動再生</span>
    </button>
  </div>
  <button class="gallery-sensitive-toggle" type="button" data-gallery-sensitive-toggle aria-pressed="true" aria-label="センシティブ作品を非表示">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.5"/><path class="eye-slash" d="M3 3 21 21"/></svg>
  </button>
  <button type="button" class="gallery-top" aria-label="一番上に戻る" title="一番上に戻る">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4H20M5 14L12 7 19 14M12 7V21"/></svg>
  </button>
</div>

<aside class="gallery-correction-builder" data-gallery-correction-builder hidden aria-label="キャラクター振り分け修正">
  <strong>振り分け修正</strong>
  <p>画像の「IDコピー」をキャラクターへドロップ</p>
  <div class="gallery-character-drop-list" data-gallery-character-drop-list></div>
  <div class="gallery-correction-builder-actions">
    <button type="button" data-gallery-correction-copy disabled>修正依頼文をコピー</button>
    <button type="button" data-gallery-correction-clear disabled>クリア</button>
  </div>
  <span data-gallery-correction-status aria-live="polite"></span>
</aside>

<div class="gallery-maintenance" data-gallery-maintenance hidden>
  <strong>ローカル管理モード</strong>
  <span><span data-gallery-ng-count>0</span>件選択</span>
  <button type="button" data-gallery-ng-copy disabled>選択したIDをコピー</button>
  <button type="button" data-gallery-ng-clear disabled>選択解除</button>
  <span class="gallery-maintenance-status" data-gallery-ng-status aria-live="polite"></span>
</div>

{% assign gallery_items = site.data.gallery_items | sort: "date" | reverse %}
{% assign gallery_tags = "" | split: "" %}
{% for item in gallery_items %}
  {% if item.tags %}
    {% for tag in item.tags %}
      {% assign gallery_tags = gallery_tags | push: tag %}
    {% endfor %}
  {% endif %}
{% endfor %}
{% assign gallery_tags = gallery_tags | uniq | sort %}

<details class="gallery-filter">
  <summary class="gallery-filter-summary">
    <span>タグで絞り込む</span>
    <span class="gallery-filter-current" data-gallery-filter-current>すべて</span>
  </summary>
  <div class="gallery-filter-tags" role="group" aria-label="ギャラリーのタグ絞り込み">
    <button class="gallery-filter-button" type="button" data-gallery-filter="all" aria-pressed="true">すべて<span class="gallery-filter-count">（{{ gallery_items.size }}）</span></button>
    {% for tag in gallery_tags %}
      {% assign tag_count = 0 %}
      {% for item in gallery_items %}
        {% if item.tags contains tag %}
          {% assign tag_count = tag_count | plus: 1 %}
        {% endif %}
      {% endfor %}
      <button class="gallery-filter-button" type="button" data-gallery-filter="{{ tag | escape }}" aria-pressed="false">{{ tag }}<span class="gallery-filter-count">（{{ tag_count }}）</span></button>
    {% endfor %}
  </div>
</details>

<section class="gallery-grid" data-gallery-view="cards">
  {% for item in gallery_items %}
    {% assign thumb_src = item.src %}
    {% if item.src contains '.jpg' %}
      {% assign thumb_src = item.src | replace: '.jpg', '.webp' %}
    {% elsif item.src contains '.JPG' %}
      {% assign thumb_src = item.src | replace: '.JPG', '.webp' %}
    {% elsif item.src contains '.jpeg' %}
      {% assign thumb_src = item.src | replace: '.jpeg', '.webp' %}
    {% elsif item.src contains '.JPEG' %}
      {% assign thumb_src = item.src | replace: '.JPEG', '.webp' %}
    {% elsif item.src contains '.png' %}
      {% assign thumb_src = item.src | replace: '.png', '.webp' %}
    {% elsif item.src contains '.PNG' %}
      {% assign thumb_src = item.src | replace: '.PNG', '.webp' %}
    {% endif %}
    {% assign webp_match = site.static_files | where: "relative_path", thumb_src %}
    {% assign thumb_position = item.thumb_position | default: "50% 50%" %}
    <figure class="gallery-card{% if item.sensitive %} sensitive{% endif %}" data-gallery-id="{{ item['id'] | escape }}" data-gallery-tags="{% if item.tags %}{{ item.tags | join: '|' }}{% endif %}" data-gallery-sensitive="{% if item.sensitive %}true{% else %}false{% endif %}">
      <div class="gallery-maintenance-actions">
        <label class="gallery-ng-selector" title="NG候補として選択">
          <input type="checkbox" value="{{ item['id'] | escape }}" data-gallery-ng-checkbox aria-label="NG候補として選択">
        </label>
        <button class="gallery-id-copy" type="button" data-gallery-id-copy="{{ item['id'] | escape }}" title="この画像のIDをコピー">IDコピー</button>
      </div>
      <button class="gallery-link" type="button" data-gallery-src="{{ item.src | relative_url }}" data-gallery-title="{{ item.title }}" data-gallery-description="{{ item.description | default: '' | escape }}" data-gallery-x-url="{{ item.x_url | default: '' | escape }}" data-gallery-index="{{ forloop.index0 }}">
        <picture>
          {% if webp_match and webp_match.size > 0 %}
            <source data-srcset="{{ thumb_src | relative_url }}" type="image/webp">
          {% endif %}
          <img
            src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="
            data-src="{{ item.src | relative_url }}"
            alt="{{ item.title | default: 'gallery image' }}"
            loading="lazy"
            style="--gallery-thumb-position: {{ thumb_position }};"
          >
        </picture>
      </button>
      {% if item.title or item.tags %}
        <figcaption class="gallery-caption">
          {% if item.title %}
            <p class="gallery-title">
              {% if item.sensitive %}
                <img class="gallery-sensitive-icon" src="{{ '/assets/images/site/icon/sensitive/sentitiveicon.svg' | relative_url }}" alt="センシティブ">
              {% endif %}
              {{ item.title }}
            </p>
          {% endif %}
          {% if item.tags %}
            <div class="gallery-tags">
              {% for tag in item.tags %}
                <button class="gallery-tag" type="button" data-gallery-filter-tag="{{ tag }}">{{ tag }}</button>
              {% endfor %}
            </div>
          {% endif %}
        </figcaption>
      {% endif %}
    </figure>
  {% endfor %}
</section>

<p class="gallery-empty" hidden>このタグの画像はまだありません。</p>

<div class="gallery-welcome-modal" id="gallery-welcome-modal" aria-hidden="true">
  <div class="gallery-welcome-backdrop" data-gallery-welcome-close></div>
  <div class="gallery-welcome-dialog" role="dialog" aria-modal="true" aria-labelledby="gallery-welcome-message">
    <button class="gallery-welcome-close" type="button" aria-label="閉じる" data-gallery-welcome-close>×</button>
    <img
      class="gallery-welcome-image"
      data-welcome-images="{{ '/assets/images/gallery/shirabe/x-2123525896569254038-02.jpg' | relative_url }}|{{ '/assets/images/gallery/shirabe/HQDYNcva4AABsty.jpg' | relative_url }}|{{ '/assets/images/gallery/shirabe/HNvni2kacAAT_6L.jpg' | relative_url }}"
      alt="調のイラスト"
    >
    <div class="gallery-welcome-copy">
      <p class="gallery-welcome-name">SHIRABE</p>
      <p class="gallery-welcome-message" id="gallery-welcome-message">また来たんすか？</p>
      <button class="gallery-welcome-enter" type="button" data-gallery-welcome-close>ギャラリーを見る</button>
      <label class="gallery-welcome-preference">
        <input type="checkbox" data-gallery-welcome-skip autocomplete="off">
        再表示しない
      </label>
    </div>
  </div>
</div>

<div class="gallery-modal" id="gallery-modal" aria-hidden="true">
  <div class="gallery-modal-backdrop" data-gallery-close></div>
  <div class="gallery-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="gallery-modal-title">
    <button class="gallery-modal-nav gallery-modal-prev" type="button" aria-label="前の画像" data-gallery-prev>‹</button>
    <button class="gallery-modal-nav gallery-modal-next" type="button" aria-label="次の画像" data-gallery-next>›</button>
    <button class="gallery-modal-close" type="button" aria-label="閉じる" data-gallery-close>×</button>
    <div class="gallery-modal-media" data-gallery-description-toggle>
      <img class="gallery-modal-image" src="" alt="" id="gallery-modal-image">
      <div class="gallery-modal-actions">
        <button class="gallery-modal-alt-button" type="button" aria-label="説明文を表示" aria-pressed="false" data-gallery-alt-toggle hidden>ALT</button>
        <a class="gallery-modal-x-link" href="" target="_blank" rel="noopener noreferrer" aria-label="Xの投稿を開く" data-gallery-x-link hidden>X</a>
        <button class="gallery-modal-report-button" type="button" aria-expanded="false" aria-controls="gallery-report-panel" data-gallery-report-open="character">
          <img src="{{ '/assets/images/site/icon/report-warning.svg' | relative_url }}" alt="">
          <span>誤判定を報告</span>
        </button>
        <button class="gallery-modal-report-button" type="button" aria-expanded="false" aria-controls="gallery-report-panel" data-gallery-report-open="tag">
          タグを提案
        </button>
      </div>
      <div class="gallery-modal-description" id="gallery-modal-description" aria-hidden="true"></div>
      <section class="gallery-report-panel" id="gallery-report-panel" data-gallery-report-panel hidden aria-labelledby="gallery-report-title">
        <div class="gallery-report-heading">
          <div>
            <h3 id="gallery-report-title">ギャラリーの修正依頼</h3>
          </div>
          <button type="button" class="gallery-report-close" aria-label="報告画面を閉じる" data-gallery-report-close>×</button>
        </div>
        <div class="gallery-report-tabs" role="tablist" aria-label="修正依頼の種類">
          <button type="button" role="tab" id="gallery-report-character-tab" aria-controls="gallery-report-character" aria-selected="true">キャラクター修正</button>
          <button type="button" role="tab" id="gallery-report-tag-tab" aria-controls="gallery-report-tag" aria-selected="false" tabindex="-1">タグ追加削除の提案</button>
        </div>
        <div class="gallery-report-content">
          <div class="gallery-report-fields">
            <dl class="gallery-report-current">
              <div><dt>画像ID</dt><dd data-gallery-report-id></dd></div>
            </dl>
            <div role="tabpanel" id="gallery-report-character" aria-labelledby="gallery-report-character-tab">
              <dl class="gallery-report-current">
                <div><dt>現在のキャラ</dt><dd data-gallery-report-current></dd></div>
              </dl>
              <span class="gallery-report-select-label" id="gallery-report-choice-label">正しいキャラクター（複数選択可）</span>
              <details class="gallery-report-picker" data-report-picker>
                <summary aria-labelledby="gallery-report-choice-label gallery-report-selection"><span id="gallery-report-selection">選択してください</span></summary>
                <label class="gallery-report-select-label" for="gallery-report-search">キャラクターを検索</label>
                <input id="gallery-report-search" type="search" autocomplete="off" placeholder="名前・ひらがな">
                <div class="gallery-report-options">
                  <button type="button" data-report-choice data-reading="あまぎ">天城</button>
                  <button type="button" data-report-choice data-reading="あらた">灼</button>
                  <button type="button" data-report-choice data-reading="ひばり">ヒバリ</button>
                  <button type="button" data-report-choice data-reading="つるばみ ふみか ふみさん ふみ">鶴喰 史華</button>
                  <button type="button" data-report-choice data-reading="まいる">哩</button>
                  <button type="button" data-report-choice data-reading="かいり">浬</button>
                  <button type="button" data-report-choice data-reading="くじょう">九条</button>
                  <button type="button" data-report-choice data-reading="くろしらべ">黒調</button>
                  <button type="button" data-report-choice data-reading="しらべ">調</button>
                  <button type="button" data-report-choice data-reading="しろせ">白瀬</button>
                  <button type="button" data-report-choice data-reading="すすがや">煤ヶ谷</button>
                  <button type="button" data-report-choice data-reading="たちばな">橘</button>
                  <button type="button" data-report-choice data-reading="ぼす">ボス</button>
                  <button type="button" data-report-choice data-reading="えりおっと">エリオット</button>
                  <button type="button" data-report-choice data-reading="かげと">影戸</button>
                  <button type="button" data-report-choice data-reading="みのる">稔</button>
                  <button type="button" data-report-choice data-reading="つきしろ">月城</button>
                  <button type="button" data-report-choice data-reading="とばりもり おだぎり きょうじろう 恭次郎">帳守</button>
                  <button type="button" data-report-choice data-reading="ひさめ">霈</button>
                  <button type="button" data-report-choice data-reading="なつめ">棗</button>
                  <button type="button" data-report-choice data-reading="るーかす るき">ルーカス</button>
                  <button type="button" data-report-choice data-reading="じぇしか">ジェシカ</button>
                  <button type="button" data-report-choice data-reading="しろせのあね">白瀬の姉</button>
                  <button type="button" data-report-choice data-reading="しろせのいもうと">白瀬の妹</button>
                  <button type="button" data-report-choice data-reading="あまぎのあに">天城の兄</button>
                  <button type="button" data-report-choice data-reading="はやせ">湍</button>
                  <button type="button" data-report-choice data-reading="わん いーしゃん">王 逸翔</button>
                  <button type="button" data-report-choice data-reading="ふば じるい">巫馬 梓睿</button>
                  <button type="button" data-report-choice data-reading="じゅんぜ">俊哲</button>
                  <button type="button" data-report-choice data-reading="かげまる">影丸</button>
                  <button type="button" data-report-choice data-reading="ももち">百地</button>
                  <button type="button" data-report-choice data-reading="さくらば">桜庭</button>
                  <button type="button" data-report-choice data-reading="そめたに">染谷</button>
                  <button type="button" data-report-choice data-reading="しど かいせい 峡世 志渡 峡世">志渡</button>
                  <button type="button" data-report-choice data-reading="しもがき ただら 只羅 霜垣 只羅" data-local-correction-name="霜垣 只羅">霜垣</button>
                  <button type="button" data-report-choice data-reading="じろ">ジロ</button>
                  <button type="button" data-report-choice data-reading="ますたー">マスター</button>
                  <button type="button" data-report-choice data-reading="けいさいたいしょうがい" data-report-excluded>掲載対象外</button>
                  <p data-report-no-results role="status" hidden>一致するキャラクターがいません。</p>
                </div>
                <button type="button" data-report-other>その他</button>
              </details>
              <div class="gallery-report-other" data-report-other-field hidden>
                <label class="gallery-report-select-label" for="gallery-report-other">キャラクター名を入力</label>
                <input id="gallery-report-other" type="text" autocomplete="off" maxlength="80">
              </div>
            </div>
            <div role="tabpanel" id="gallery-report-tag" aria-labelledby="gallery-report-tag-tab" hidden>
              <dl class="gallery-report-current">
                <div><dt>現在のタグ</dt><dd data-gallery-report-tags></dd></div>
              </dl>
              <div class="gallery-report-tag-mode" role="group" aria-label="タグの操作">
                <button type="button" class="gallery-filter-button" data-report-tag-mode="add" aria-pressed="true">追加</button>
                <button type="button" class="gallery-filter-button" data-report-tag-mode="remove" aria-pressed="false">削除</button>
              </div>
              <div data-report-tag-search>
                <label class="gallery-report-select-label" for="gallery-report-tag-input">追加したいタグを検索</label>
                <input id="gallery-report-tag-input" type="search" autocomplete="off" placeholder="例 子ども、学パロ">
              </div>
              <div class="gallery-report-tag-choices gallery-filter-tags" data-report-tag-choices role="group" aria-label="タグ候補"></div>
              <p class="gallery-report-note" data-report-tag-empty role="status" hidden></p>
            </div>
          </div>
          <div class="gallery-report-output">
            <p class="gallery-report-preview-label">Xの投稿文</p>
            <pre class="gallery-report-preview" data-gallery-report-preview>正しいキャラクターを選択してください。</pre>
            <a class="gallery-report-submit" href="#" target="_blank" rel="noopener noreferrer" data-gallery-report-submit aria-disabled="true">
              Xで報告する
            </a>
            <p class="gallery-report-note">投稿前にXの画面で内容を確認・編集できます。</p>
          </div>
        </div>
      </section>
    </div>
    <p class="gallery-modal-title" id="gallery-modal-title"></p>
  </div>
</div>

<script>
  (function () {
    var modal = document.getElementById('gallery-welcome-modal');
    if (!modal) return;

    var cookieKey = 'galleryWelcomeShirabe202612Dismissed';
    var startsAt = Date.parse('2026-12-01T00:00:00+09:00');
    var expiresAt = Date.parse('2027-01-01T00:00:00+09:00');
    var now = Date.now();
    if (now < startsAt || now >= expiresAt) return;
    if (document.cookie.split(';').some(function (entry) {
      return entry.trim() === cookieKey + '=true';
    })) return;

    var image = modal.querySelector('[data-welcome-images]');
    var images = image.dataset.welcomeImages.split('|');
    image.src = images[Math.floor(Math.random() * images.length)];

    var skip = modal.querySelector('[data-gallery-welcome-skip]');
    skip.checked = false;
    skip.addEventListener('change', function () {
      var cookieAttributes = '; Path=/; SameSite=Lax';
      if (location.protocol === 'https:') cookieAttributes += '; Secure';
      document.cookie = skip.checked
        ? cookieKey + '=true; Expires=' + new Date(expiresAt).toUTCString() + cookieAttributes
        : cookieKey + '=; Max-Age=0' + cookieAttributes;
    });

    var closeButton = modal.querySelector('.gallery-welcome-close');
    var closeModal = function () {
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-gallery-welcome-open');
    };

    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-gallery-welcome-open');

    modal.addEventListener('click', function (event) {
      if (event.target.closest('[data-gallery-welcome-close]')) {
        closeModal();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') {
        closeModal();
      }
    });

    window.requestAnimationFrame(function () {
      if (closeButton) closeButton.focus();
    });
  })();
</script>

<script>
  (function () {
    var localHosts = ['localhost', '127.0.0.1', '::1'];
    if (localHosts.indexOf(window.location.hostname) === -1) return;

    var maintenance = document.querySelector('[data-gallery-maintenance]');
    var correctionBuilder = document.querySelector('[data-gallery-correction-builder]');
    var checkboxes = Array.prototype.slice.call(document.querySelectorAll('[data-gallery-ng-checkbox]'));
    var idCopyButtons = Array.prototype.slice.call(document.querySelectorAll('[data-gallery-id-copy]'));
    if (!maintenance || !checkboxes.length) return;

    var count = maintenance.querySelector('[data-gallery-ng-count]');
    var copyButton = maintenance.querySelector('[data-gallery-ng-copy]');
    var clearButton = maintenance.querySelector('[data-gallery-ng-clear]');
    var status = maintenance.querySelector('[data-gallery-ng-status]');
    document.body.classList.add('is-gallery-maintenance');
    maintenance.hidden = false;

    var correctionCharacters = Array.from(document.querySelectorAll('[data-report-choice]'), function (choice) {
      return choice.getAttribute('data-local-correction-name') || choice.textContent;
    });
    var correctionAssignments = new Map();
    var dropList = correctionBuilder.querySelector('[data-gallery-character-drop-list]');
    var correctionCopy = correctionBuilder.querySelector('[data-gallery-correction-copy]');
    var correctionClear = correctionBuilder.querySelector('[data-gallery-correction-clear]');
    var correctionStatus = correctionBuilder.querySelector('[data-gallery-correction-status]');
    correctionCharacters.forEach(function (character) {
      var box = document.createElement('button');
      box.type = 'button';
      box.className = 'gallery-character-drop-box';
      box.setAttribute('data-gallery-character-drop', character);
      box.innerHTML = '<span></span><small>0</small>';
      box.querySelector('span').textContent = character;
      dropList.appendChild(box);
    });
    correctionBuilder.hidden = false;

    var selectedIds = function () {
      return checkboxes.filter(function (checkbox) { return checkbox.checked; })
        .map(function (checkbox) { return checkbox.value; });
    };

    var updateState = function () {
      var selected = selectedIds();
      count.textContent = String(selected.length);
      copyButton.disabled = selected.length === 0;
      clearButton.disabled = selected.length === 0;
      checkboxes.forEach(function (checkbox) {
        var card = checkbox.closest('.gallery-card');
        if (card) card.classList.toggle('is-ng-selected', checkbox.checked);
      });
      status.textContent = '';
    };

    var copyText = function (text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text);
      }
      var textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      var copied = document.execCommand('copy');
      textarea.remove();
      return copied ? Promise.resolve() : Promise.reject(new Error('copy failed'));
    };

    var correctionText = function () {
      return correctionCharacters.map(function (character) {
        var ids = Array.from(correctionAssignments.entries())
          .filter(function (entry) { return entry[1] === character; })
          .map(function (entry) { return entry[0]; });
        return ids.length ? character + '\n' + ids.join('\n') : '';
      }).filter(Boolean).join('\n\n');
    };

    var updateCorrectionState = function () {
      var hasAssignments = correctionAssignments.size > 0;
      correctionCopy.disabled = !hasAssignments;
      correctionClear.disabled = !hasAssignments;
      dropList.querySelectorAll('[data-gallery-character-drop]').forEach(function (box) {
        var character = box.getAttribute('data-gallery-character-drop');
        var total = Array.from(correctionAssignments.values()).filter(function (value) { return value === character; }).length;
        box.querySelector('small').textContent = String(total);
        box.classList.toggle('has-items', total > 0);
      });
    };

    checkboxes.forEach(function (checkbox) {
      checkbox.addEventListener('change', updateState);
    });
    idCopyButtons.forEach(function (button) {
      button.draggable = true;
      button.addEventListener('dragstart', function (event) {
        var id = button.getAttribute('data-gallery-id-copy');
        event.dataTransfer.effectAllowed = 'copy';
        event.dataTransfer.setData('text/plain', id);
        button.classList.add('is-dragging');
      });
      button.addEventListener('dragend', function () {
        button.classList.remove('is-dragging');
      });
      button.addEventListener('click', function () {
        var id = button.getAttribute('data-gallery-id-copy');
        copyText(id).then(function () {
          status.textContent = id + ' をコピーしました';
        }).catch(function () {
          status.textContent = 'コピーできませんでした';
        });
      });
    });
    dropList.addEventListener('dragover', function (event) {
      var box = event.target.closest('[data-gallery-character-drop]');
      if (!box) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      box.classList.add('is-drag-over');
    });
    dropList.addEventListener('dragleave', function (event) {
      var box = event.target.closest('[data-gallery-character-drop]');
      if (box) box.classList.remove('is-drag-over');
    });
    dropList.addEventListener('drop', function (event) {
      var box = event.target.closest('[data-gallery-character-drop]');
      if (!box) return;
      event.preventDefault();
      box.classList.remove('is-drag-over');
      var id = event.dataTransfer.getData('text/plain');
      if (!id || !idCopyButtons.some(function (button) { return button.getAttribute('data-gallery-id-copy') === id; })) return;
      var character = box.getAttribute('data-gallery-character-drop');
      correctionAssignments.set(id, character);
      correctionStatus.textContent = id + ' → ' + character;
      updateCorrectionState();
    });
    correctionCopy.addEventListener('click', function () {
      copyText(correctionText()).then(function () {
        correctionStatus.textContent = correctionAssignments.size + '件の修正依頼文をコピーしました';
      }).catch(function () {
        correctionStatus.textContent = 'コピーできませんでした';
      });
    });
    correctionClear.addEventListener('click', function () {
      correctionAssignments.clear();
      correctionStatus.textContent = '';
      updateCorrectionState();
    });
    copyButton.addEventListener('click', function () {
      var ids = selectedIds();
      copyText(ids.join('\n')).then(function () {
        status.textContent = ids.length + '件のIDをコピーしました';
      }).catch(function () {
        status.textContent = 'コピーできませんでした';
      });
    });
    clearButton.addEventListener('click', function () {
      checkboxes.forEach(function (checkbox) { checkbox.checked = false; });
      updateState();
    });
    updateState();
    updateCorrectionState();
  })();
</script>

<script>
  (function () {
    var gallery = document.querySelector('.gallery-grid');
    var modal = document.getElementById('gallery-modal');
    var modalDialog = modal ? modal.querySelector('.gallery-modal-dialog') : null;
    var modalMedia = modal ? modal.querySelector('.gallery-modal-media') : null;
    var modalImage = document.getElementById('gallery-modal-image');
    var modalTitle = document.getElementById('gallery-modal-title');
    var modalDescription = document.getElementById('gallery-modal-description');
    var modalAltButton = modal ? modal.querySelector('[data-gallery-alt-toggle]') : null;
    var modalXLink = modal ? modal.querySelector('[data-gallery-x-link]') : null;
    var reportOpenButtons = modal ? Array.from(modal.querySelectorAll('[data-gallery-report-open]')) : [];
    var reportPanel = modal ? modal.querySelector('[data-gallery-report-panel]') : null;
    var reportCloseButton = modal ? modal.querySelector('[data-gallery-report-close]') : null;
    var reportId = modal ? modal.querySelector('[data-gallery-report-id]') : null;
    var reportCurrent = modal ? modal.querySelector('[data-gallery-report-current]') : null;
    var reportPicker = modal ? modal.querySelector('[data-report-picker]') : null;
    var reportPreview = modal ? modal.querySelector('[data-gallery-report-preview]') : null;
    var reportSubmit = modal ? modal.querySelector('[data-gallery-report-submit]') : null;
    if (!gallery || !modal || !modalImage || !modalDialog || !modalMedia || !modalDescription || !modalAltButton || !modalXLink || !reportOpenButtons.length || !reportPanel || !reportPicker || !reportSubmit) return;

    var siteHeader = document.querySelector('.site-header');
    var updateHeaderHeight = function () {
      if (!siteHeader) return;
      document.documentElement.style.setProperty('--site-header-height', siteHeader.offsetHeight + 'px');
    };
    updateHeaderHeight();
    window.addEventListener('load', updateHeaderHeight);
    window.addEventListener('resize', updateHeaderHeight);
    if (siteHeader && 'ResizeObserver' in window) {
      var headerObserver = new ResizeObserver(updateHeaderHeight);
      headerObserver.observe(siteHeader);
    }

    var cards = Array.prototype.slice.call(gallery.querySelectorAll('.gallery-card'));
    var triggers = Array.prototype.slice.call(gallery.querySelectorAll('.gallery-link'));
    var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.gallery-filter-tags [data-gallery-filter]'));
    var filterPanel = document.querySelector('.gallery-filter');
    var filterSummary = filterPanel.querySelector('summary');
    var filterCurrent = filterPanel.querySelector('[data-gallery-filter-current]');
    var sensitiveToggleButton = document.querySelector('[data-gallery-sensitive-toggle]');
    var galleryToolbar = document.querySelector('[data-gallery-toolbar]');
    var emptyState = document.querySelector('.gallery-empty');
    var currentIndex = -1;
    var currentFilter = 'all';
    var hideSensitive = true;
    var touchStartX = null;
    var swipeThreshold = 40;
    var currentGalleryId = '';
    var currentCharacter = '';
    var currentReportTags = [];

    var selectedReportChoices = new Set();
    var reportEntry = null;
    var reportTabs = Array.from(reportPanel.querySelectorAll('[role="tab"]'));
    var reportTagTab = reportPanel.querySelector('#gallery-report-tag-tab');
    var reportTags = reportPanel.querySelector('[data-gallery-report-tags]');
    var reportTagInput = reportPanel.querySelector('#gallery-report-tag-input');
    var reportTagSearch = reportPanel.querySelector('[data-report-tag-search]');
    var reportTagChoices = reportPanel.querySelector('[data-report-tag-choices]');
    var reportTagEmpty = reportPanel.querySelector('[data-report-tag-empty]');
    var reportTagModeButtons = Array.from(reportPanel.querySelectorAll('[data-report-tag-mode]'));
    var galleryTagNames = filterButtons
      .filter(function (button) { return button.dataset.galleryFilter !== 'all'; })
      .map(function (button) { return button.dataset.galleryFilter; });
    var selectedTags = { add: new Set(), remove: new Set() };
    var tagMode = 'add';
    var reportSummary = reportPicker.querySelector('summary');
    var reportSelection = reportPicker.querySelector('#gallery-report-selection');
    var reportSearch = reportPicker.querySelector('#gallery-report-search');
    var reportChoices = Array.from(reportPicker.querySelectorAll('[data-report-choice]'));
    var reportNoResults = reportPicker.querySelector('[data-report-no-results]');
    var reportOtherField = reportPanel.querySelector('[data-report-other-field]');
    var reportOther = reportOtherField.querySelector('input');
    var reportOtherButton = reportPicker.querySelector('[data-report-other]');
    var reportExcluded = reportPicker.querySelector('[data-report-excluded]');
    var reportOptions = reportChoices.concat(reportOtherButton);

    var searchKey = function (value) {
      return value.normalize('NFKC').toLowerCase().replace(/[\s・]/g, '').replace(/[ァ-ヶ]/g, function (kana) {
        return String.fromCharCode(kana.charCodeAt(0) - 0x60);
      });
    };

    var filterReportChoices = function () {
      var query = searchKey(reportSearch.value);
      reportChoices.forEach(function (choice) {
        var nameMatches = searchKey(choice.textContent).includes(query);
        var readingMatches = searchKey(choice.dataset.reading).includes(query);
        choice.hidden = !nameMatches && !readingMatches;
      });
      reportNoResults.hidden = reportChoices.some(function (choice) { return !choice.hidden; });
    };

    var renderTagChoices = function () {
      var removing = tagMode === 'remove';
      var query = searchKey(reportTagInput.value);
      var candidates = removing ? currentReportTags : galleryTagNames.filter(function (tag) {
        return query && searchKey(tag).includes(query) && !currentReportTags.includes(tag);
      });
      reportTagSearch.hidden = removing;
      reportTagModeButtons.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.reportTagMode === tagMode));
      });
      reportTagChoices.replaceChildren();
      candidates.forEach(function (tag) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'gallery-filter-button';
        button.dataset.reportTagChoice = tag;
        button.textContent = tag;
        button.setAttribute('aria-pressed', String(selectedTags[tagMode].has(tag)));
        reportTagChoices.append(button);
      });
      reportTagEmpty.hidden = candidates.length > 0 || (!removing && !query);
      reportTagEmpty.textContent = removing ? 'この画像にはタグが付いていません。' : '追加できるタグが見つかりません。';
    };

    var reportText = function (correction) {
      return '@Mimmyzeta000\n【キャラクター修正依頼】\nキャラクターID「' + currentGalleryId + '」\n現在キャラ「' + currentCharacter + '」→修正「' + correction + '」\n#クロトバサイト修正依頼';
    };

    var setReportDraft = function (preview, text, buttonLabel) {
      reportPreview.textContent = preview;
      reportSubmit.textContent = buttonLabel;
      reportSubmit.setAttribute('aria-disabled', String(!text));
      reportSubmit.href = text ? 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) : '#';
    };

    var updateReport = function () {
      if (reportTagTab.getAttribute('aria-selected') === 'true') {
        var tags = Array.from(selectedTags[tagMode]);
        var removing = tagMode === 'remove';
        var operation = removing ? '削除' : '追加';
        var draft = tags.length ? '@Mimmyzeta000\n【タグ' + operation + 'の提案】\n画像ID「' + currentGalleryId +
          '」\n' + operation + '希望タグ「' + tags.join('、') + '」\n#クロトバサイト修正依頼' : '';
        setReportDraft(draft || operation + 'したいタグを選んでください。', draft, 'Xで提案する');
        return;
      }
      var choices = Array.from(selectedReportChoices);
      var needsOtherName = selectedReportChoices.has(reportOtherButton) && !reportOther.value.trim();
      var names = choices.map(function (choice) {
        return choice === reportOtherButton ? reportOther.value.trim() : choice.textContent;
      }).filter(Boolean);
      var uniqueNames = new Map();
      names.forEach(function (name) {
        var key = searchKey(name);
        if (!uniqueNames.has(key)) uniqueNames.set(key, name);
      });
      var correction = Array.from(uniqueNames.values()).join('、');
      var isValid = !needsOtherName && Boolean(correction) &&
        (uniqueNames.size > 1 || !uniqueNames.has(searchKey(currentCharacter)));
      reportOptions.forEach(function (choice) {
        choice.setAttribute('aria-pressed', String(selectedReportChoices.has(choice)));
      });
      reportSelection.textContent = choices.map(function (choice) {
        return choice === reportOtherButton && reportOther.value.trim() ? reportOther.value.trim() : choice.textContent;
      }).join('、') || '選択してください';
      var text = reportText(correction);
      var preview = needsOtherName ? 'キャラクター名を入力してください。' :
        (correction ? text : '正しいキャラクターを選択してください。');
      setReportDraft(preview, isValid ? text : '', 'Xで報告する');
    };

    var activateReportTab = function (activeTab) {
      reportTabs.forEach(function (tab) {
        var selected = tab === activeTab;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
      });
      reportPicker.open = false;
      reportPanel.scrollTop = 0;
      updateReport();
    };

    var closeReport = function () {
      reportPicker.open = false;
      reportPanel.hidden = true;
      if (reportEntry) reportEntry.setAttribute('aria-expanded', 'false');
      modalDialog.classList.remove('is-report-open');
      modalDialog.setAttribute('aria-labelledby', 'gallery-modal-title');
    };

    var openReport = function (entry) {
      reportEntry = entry;
      reportPanel.hidden = false;
      entry.setAttribute('aria-expanded', 'true');
      modalDialog.classList.add('is-report-open');
      modalDialog.setAttribute('aria-labelledby', 'gallery-report-title');
      activateReportTab(entry.dataset.galleryReportOpen === 'tag' ? reportTagTab : reportTabs[0]);
      reportCloseButton.focus({ preventScroll: true });
    };

    var getVisibleTriggers = function () {
      return triggers.filter(function (trigger) {
        var card = trigger.closest('.gallery-card');
        return card && !card.hidden;
      });
    };

    var renderModal = function (index) {
      var visibleTriggers = getVisibleTriggers();
      var trigger = visibleTriggers[index];
      if (!trigger) return;
      currentIndex = index;
      var src = trigger.getAttribute('data-gallery-src');
      var title = trigger.getAttribute('data-gallery-title');
      var description = trigger.getAttribute('data-gallery-description') || '';
      var xUrl = trigger.getAttribute('data-gallery-x-url') || '';
      var card = trigger.closest('.gallery-card');
      var tags = card ? (card.getAttribute('data-gallery-tags') || '').split('|') : [];
      currentGalleryId = card ? card.getAttribute('data-gallery-id') || '' : '';
      currentCharacter = tags[0] || title || '不明';
      modalImage.src = src;
      modalImage.alt = title || 'gallery image';
      modalTitle.textContent = title || '';
      modalDescription.textContent = description;
      modalDescription.setAttribute('aria-hidden', 'true');
      var hasDescription = Boolean(description.trim());
      modalMedia.classList.toggle('has-description', hasDescription);
      modalMedia.classList.remove('is-description-visible');
      modalAltButton.hidden = !hasDescription;
      modalAltButton.setAttribute('aria-pressed', 'false');
      modalAltButton.setAttribute('aria-label', '説明文を表示');
      modalXLink.hidden = !xUrl;
      modalXLink.href = xUrl || '';
      reportId.textContent = currentGalleryId;
      reportCurrent.textContent = currentCharacter;
      currentReportTags = Array.from(new Set(tags.filter(Boolean)));
      reportTags.textContent = currentReportTags.join('、') || 'なし';
      reportTagInput.value = '';
      tagMode = 'add';
      selectedTags.add.clear();
      selectedTags.remove.clear();
      renderTagChoices();
      selectedReportChoices.clear();
      reportSearch.value = '';
      reportOther.value = '';
      reportOtherField.hidden = true;
      filterReportChoices();
      closeReport();
      updateReport();
    };

    var openModal = function (index) {
      renderModal(index);
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-gallery-modal-open');
    };

    var closeModal = function () {
      modal.setAttribute('aria-hidden', 'true');
      modalImage.src = '';
      modalTitle.textContent = '';
      modalDescription.textContent = '';
      modalDescription.setAttribute('aria-hidden', 'true');
      modalMedia.classList.remove('has-description', 'is-description-visible');
      modalAltButton.hidden = true;
      modalAltButton.setAttribute('aria-pressed', 'false');
      modalAltButton.setAttribute('aria-label', '説明文を表示');
      modalXLink.hidden = true;
      modalXLink.href = '';
      closeReport();
      document.body.classList.remove('is-gallery-modal-open');
    };

    var toggleDescription = function () {
      if (!modalMedia.classList.contains('has-description')) return;
      var isVisible = modalMedia.classList.toggle('is-description-visible');
      modalDescription.setAttribute('aria-hidden', String(!isVisible));
      modalAltButton.setAttribute('aria-pressed', String(isVisible));
      modalAltButton.setAttribute('aria-label', isVisible ? '説明文を非表示' : '説明文を表示');
    };

    var showRelativeImage = function (direction) {
      var visibleTriggers = getVisibleTriggers();
      if (currentIndex < 0 || !visibleTriggers.length) return;
      var nextIndex = currentIndex + direction;
      if (nextIndex < 0) {
        nextIndex = visibleTriggers.length - 1;
      } else if (nextIndex >= visibleTriggers.length) {
        nextIndex = 0;
      }
      renderModal(nextIndex);
    };

    gallery.addEventListener('click', function (event) {
      var tagTrigger = event.target.closest('[data-gallery-filter-tag]');
      if (tagTrigger) {
        applyFilter(tagTrigger.getAttribute('data-gallery-filter-tag'));
        return;
      }
      var trigger = event.target.closest('.gallery-link');
      if (!trigger) return;
      var visibleTriggers = getVisibleTriggers();
      var index = visibleTriggers.indexOf(trigger);
      if (Number.isNaN(index)) return;
      openModal(index);
    });

    modal.addEventListener('click', function (event) {
      if (event.target.closest('[data-gallery-close]')) {
        closeModal();
        return;
      }
      if (event.target.closest('[data-gallery-prev]')) {
        showRelativeImage(-1);
        return;
      }
      if (event.target.closest('[data-gallery-next]')) {
        showRelativeImage(1);
        return;
      }
      if (event.target.closest('[data-gallery-alt-toggle]')) {
        toggleDescription();
        return;
      }
      var entry = event.target.closest('[data-gallery-report-open]');
      if (entry) {
        openReport(entry);
        return;
      }
      if (event.target.closest('[data-gallery-report-close]')) {
        closeReport();
        reportEntry.focus();
      }
    });

    reportSearch.addEventListener('input', filterReportChoices);
    reportOther.addEventListener('input', updateReport);
    reportTagInput.addEventListener('input', renderTagChoices);
    reportTagModeButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        tagMode = button.dataset.reportTagMode;
        renderTagChoices();
        updateReport();
      });
    });
    reportTagChoices.addEventListener('click', function (event) {
      var choice = event.target.closest('[data-report-tag-choice]');
      if (!choice) return;
      var tag = choice.dataset.reportTagChoice;
      var selection = selectedTags[tagMode];
      if (selection.has(tag)) selection.delete(tag);
      else selection.add(tag);
      choice.setAttribute('aria-pressed', String(selection.has(tag)));
      updateReport();
    });
    reportTabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () { activateReportTab(tab); });
      tab.addEventListener('keydown', function (event) {
        var next;
        if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = reportTabs.length - 1;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          var offset = event.key === 'ArrowLeft' ? -1 : 1;
          next = (index + offset + reportTabs.length) % reportTabs.length;
        } else return;
        event.preventDefault();
        activateReportTab(reportTabs[next]);
        reportTabs[next].focus();
      });
    });
    reportPicker.addEventListener('click', function (event) {
      var choice = event.target.closest('[data-report-choice], [data-report-other]');
      if (!choice) return;
      if (selectedReportChoices.has(choice)) {
        selectedReportChoices.delete(choice);
      } else {
        if (choice === reportExcluded) selectedReportChoices.clear();
        else selectedReportChoices.delete(reportExcluded);
        selectedReportChoices.add(choice);
      }
      reportOtherField.hidden = !selectedReportChoices.has(reportOtherButton);
      if (reportOtherField.hidden) reportOther.value = '';
      reportPicker.open = false;
      reportSearch.value = '';
      filterReportChoices();
      reportPicker.querySelector('.gallery-report-options').scrollTop = 0;
      if (choice === reportOtherButton && !reportOtherField.hidden) reportOther.focus();
      else reportSummary.focus();
      updateReport();
    });
    reportSubmit.addEventListener('click', function (event) {
      if (reportSubmit.getAttribute('aria-disabled') === 'true') event.preventDefault();
    });

    document.addEventListener('keydown', function (event) {
      if (modal.getAttribute('aria-hidden') === 'true') return;
      if (event.key === 'Escape' && !event.isComposing) {
        if (reportPicker.open) {
          reportPicker.open = false;
          reportSummary.focus();
          return;
        }
        if (!reportPanel.hidden) {
          closeReport();
          reportEntry.focus();
          return;
        }
        closeModal();
      } else if (!reportPanel.hidden) {
        return;
      } else if (event.key === 'ArrowLeft') {
        showRelativeImage(-1);
      } else if (event.key === 'ArrowRight') {
        showRelativeImage(1);
      }
    });

    modalDialog.addEventListener('touchstart', function (event) {
      if (!reportPanel.hidden || !event.touches || event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
    }, { passive: true });

    modalDialog.addEventListener('touchend', function (event) {
      if (touchStartX === null || !event.changedTouches || !event.changedTouches.length) return;
      var deltaX = event.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(deltaX) < swipeThreshold) return;
      if (deltaX > 0) {
        showRelativeImage(-1);
      } else {
        showRelativeImage(1);
      }
    }, { passive: true });

    var viewContainer = document.querySelector('.gallery-grid');
    var toggleButtons = Array.prototype.slice.call(document.querySelectorAll('.gallery-toggle-button'));
    var applyFilter = function (filter) {
      currentFilter = filter;
      filterCurrent.textContent = filter === 'all' ? 'すべて' : filter;
      var visibleCount = 0;
      cards.forEach(function (card) {
        var tagString = card.getAttribute('data-gallery-tags') || '';
        var tags = tagString ? tagString.split('|') : [];
        var matches = filter === 'all' || tags.indexOf(filter) !== -1;
        var isSensitive = card.getAttribute('data-gallery-sensitive') === 'true';
        var visible = matches && (!hideSensitive || !isSensitive);
        card.hidden = !visible;
        if (visible) visibleCount += 1;
      });
      filterButtons.forEach(function (button) {
        var isActive = button.getAttribute('data-gallery-filter') === filter;
        button.setAttribute('aria-pressed', String(isActive));
      });
      if (sensitiveToggleButton) {
        sensitiveToggleButton.setAttribute('aria-pressed', String(hideSensitive));
      }
      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
      if (modal.getAttribute('aria-hidden') === 'false') {
        closeModal();
      }
      try {
        window.localStorage.setItem('galleryFilter', filter);
      } catch (e) {}
    };

    var setSensitiveVisibility = function (shouldHideSensitive) {
      hideSensitive = shouldHideSensitive;
      if (sensitiveToggleButton) {
        sensitiveToggleButton.setAttribute('aria-pressed', String(hideSensitive));
      }
      applyFilter(currentFilter);
      try {
        window.localStorage.setItem('galleryHideSensitive', String(hideSensitive));
      } catch (e) {}
    };

    var setView = function (view) {
      if (!viewContainer) return;
      viewContainer.setAttribute('data-gallery-view', view);
      toggleButtons.forEach(function (button) {
        var isActive = button.getAttribute('data-gallery-view') === view;
        button.setAttribute('aria-pressed', String(isActive));
      });
      try {
        window.localStorage.setItem('galleryView', view);
      } catch (e) {}
    };

    var preferred = null;
    try {
      preferred = window.localStorage.getItem('galleryView');
    } catch (e) {}
    if (!['cards','photos','show'].includes(preferred)) {
      preferred = window.matchMedia('(max-width: 640px)').matches ? 'photos' : 'cards';
    }
    setView(preferred);

    var preferredFilter = 'all';
    try {
      preferredFilter = window.localStorage.getItem('galleryFilter') || 'all';
      if (['ふみ', 'フミ', 'ふみさん'].includes(preferredFilter)) preferredFilter = '鶴喰 史華';
    } catch (e) {}
    if (!filterButtons.some(function (button) { return button.getAttribute('data-gallery-filter') === preferredFilter; })) {
      preferredFilter = 'all';
    }

    try {
      var storedHideSensitive = window.localStorage.getItem('galleryHideSensitive');
      if (storedHideSensitive !== null) {
        hideSensitive = storedHideSensitive !== 'false';
      }
    } catch (e) {}
    applyFilter(preferredFilter);
    toggleButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        if (button.dataset.galleryView === 'show' && viewContainer.dataset.galleryView === 'show') {
          button.dispatchEvent(new Event('gallery-autoplay'));
          return;
        }
        setView(button.dataset.galleryView);
      });
    });

    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        applyFilter(button.getAttribute('data-gallery-filter'));
        filterPanel.open = false;
        filterSummary.focus({ preventScroll: true });
        if (galleryToolbar) {
          var visibleTop = galleryToolbar.getBoundingClientRect().bottom + 8;
          var summaryTop = filterSummary.getBoundingClientRect().top;
          if (summaryTop < visibleTop) window.scrollBy(0, summaryTop - visibleTop);
        }
      });
    });

    if (sensitiveToggleButton) {
      sensitiveToggleButton.addEventListener('click', function () {
        setSensitiveVisibility(!hideSensitive);
      });
    }

    var updateToolbarState = function () {
      if (!galleryToolbar) return;
      var headerHeight = siteHeader ? siteHeader.offsetHeight : 0;
      var stickyTop = headerHeight + 8;
      galleryToolbar.classList.toggle('is-stuck', galleryToolbar.getBoundingClientRect().top <= stickyTop + 1);
    };
    updateToolbarState();
    window.addEventListener('scroll', updateToolbarState, { passive: true });
    window.addEventListener('resize', updateToolbarState);

    var lazyTargets = Array.prototype.slice.call(document.querySelectorAll('.gallery-grid img[data-src]'));
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var img = entry.target;
          var picture = img.closest('picture');
          if (picture) {
            picture.querySelectorAll('source[data-srcset]').forEach(function (source) {
              source.srcset = source.getAttribute('data-srcset');
              source.removeAttribute('data-srcset');
            });
          }
          img.src = img.getAttribute('data-src');
          img.removeAttribute('data-src');
          obs.unobserve(img);
        });
      }, { rootMargin: '200px 0px' });
      lazyTargets.forEach(function (img) { observer.observe(img); });
    } else {
      lazyTargets.forEach(function (img) {
        img.src = img.getAttribute('data-src');
        img.removeAttribute('data-src');
      });
    }
  })();
</script>
