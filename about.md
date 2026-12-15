---
layout: page
title: このサイトについて
lead: このサイトの目的と、作者・運営者へのリンクをまとめています。
permalink: /about/
---

## サイトの目的

このサイトは、黒帳の世界観と登場キャラクターを一覧で見たいために、作者公認のもとファンが作成・運営しているサイトです。

<div class="about-profile-grid">
  <section class="about-profile-card">
    <p class="about-profile-card__label">黒帳作者</p>
    <h2>かごめさん</h2>
    <p>黒帳の作者さんです。作品や最新のお知らせは、作者さんのリンク先をご確認ください。</p>
    <div class="about-link-list" aria-label="かごめさんのリンク">
      <a href="https://x.com/KUROTOBA_KGM" target="_blank" rel="noopener noreferrer">Twitter / X</a>
      <a href="https://lit.link/kagome-kurotoba" target="_blank" rel="noopener noreferrer">リトリンク</a>
    </div>
  </section>

  <section class="about-profile-card">
    <p class="about-profile-card__label">サイト運営者</p>
    <h2>Mimmy</h2>
    <p>作者公認のファン活動として、このサイトの作成・更新を担当しています。</p>
    <div class="about-link-list" aria-label="Mimmyのリンク">
      <a href="https://x.com/Mimmyzeta000" target="_blank" rel="noopener noreferrer">Twitter / X</a>
      <a href="https://mikakoworld.github.io/mimmy-links/index.html" target="_blank" rel="noopener noreferrer">リトリンもどき</a>
    </div>
  </section>
</div>

## 報告先
サイトの不具合報告などはこちらからどうぞ

<div class="about-contact-list">
  <a class="about-contact-card" href="https://marshmallow-qa.com/hvtu0bnm34ropak?t=QoSHSt&amp;utm_medium=url_text&amp;utm_source=promotion" target="_blank" rel="noopener noreferrer">
    <span class="about-contact-card__title">マシュマロ</span>
    <span class="about-contact-card__text">匿名で送れます</span>
  </a>
  <a class="about-contact-card" href="https://x.com/Mimmyzeta000" target="_blank" rel="noopener noreferrer">
    <span class="about-contact-card__title">X（DM）</span>
    <span class="about-contact-card__text">直接連絡したい場合はこちら</span>
  </a>
</div>

<details class="about-font-credits">
  <summary>プロフィールメーカーのフォントクレジット</summary>
  <p>Google Fontsから配信される以下のフォントを使用しています。いずれもSIL Open Font License 1.1です。</p>
  <ul>
    {% for font in site.data.profile_fonts %}
      <li><a href="https://github.com/google/fonts/blob/main/ofl/{{ font[3] }}/OFL.txt">{{ font[1] | escape }}</a></li>
    {% endfor %}
  </ul>
</details>
