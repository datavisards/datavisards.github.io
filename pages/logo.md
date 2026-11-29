---
layout: page
title: Logo
permalink: /logo/
class: logo
description: The Visards logo and wordmark, and what each part stands for.
hint: Hover a part of either mark, or the description below, to highlight it.
parts:
  - id: word
    label: Visards
    html: “Vis” as in visualization, plus “wizards”. The letters can stand for many things, or for nothing at all. Here are a few we like.
    acronyms:
      - <b>Vis</b>ualization & <b>A</b>I <b>R</b>esearch & <b>D</b>evelopment
      - <b>Vis</b>ual <b>A</b>nalytics for <b>R</b>easoning with <b>D</b>ata
      - <b>Vis</b>ionary, <b>A</b>ccessible, <b>R</b>igorous & <b>D</b>elightful
  - id: lines
    label: The hat
    html: The A is a wizard's hat woven from four strands. We start with <i>data</i> (obviously!), <i>people</i> (and their backgrounds and tasks), and <i>compute</i> (which matters more every year as AI grows). The outermost blue strand is the <i>design</i>, where novel user interfaces bring the other three together.
  - id: cursor
    label: The <span class="logo-label-mark">wand</span>
    html: The <i>i</i> is a wand, and the golden <i>cursor</i> where its dot (the tittle) would be is the spell. We craft the wand, which takes a little magic of its own, and you cast the spell (i.e. interact). You click, speak, touch, gesture, or think, and something happens. That moment is what we design for.
  - id: logo
    label: The logo
    html: The hat on its own, with the spell on top. In the logo, the cursor leaves the wand and lands on the hat, which brings together interaction (the spell) and design (the hat).
---

<h1 class="visually-hidden">Logo</h1>

<p class="lead">Our lab builds tools that help people see patterns in data, interact with technology, and reason about complex decisions. Our logo attempts to showcase that in one picture.</p>

<div class="logo-explorer" data-logo-explorer>
  <div class="logo-stage">
    <div class="logo-stage-item">
      <p class="logo-tile-name">Logo</p>
      <figure class="logo-tile logo-tile--icon" data-part="logo">
        <div class="logo-figure" data-logo-mark="{{ '/assets/images/logos/logo.html' | relative_url }}">
          <img src="{{ '/assets/images/logos/logo.svg' | relative_url }}" alt="Visards logo">
        </div>
      </figure>
    </div>
    <div class="logo-stage-item">
      <p class="logo-tile-name">Wordmark</p>
      <figure class="logo-tile logo-tile--wordmark">
        <div class="logo-figure" data-logo-mark="{{ '/assets/images/logos/branding.html' | relative_url }}">
          <img class="logo-img-light" src="{{ '/assets/images/logos/wordmark.svg' | relative_url }}" alt="Visards">
          <img class="logo-img-dark" src="{{ '/assets/images/logos/wordmark-dark.svg' | relative_url }}" alt="Visards">
        </div>
      </figure>
    </div>
  </div>

  <p class="logo-hint">{{ page.hint }}</p>

  <div class="logo-story">
    {% for part in page.parts %}
    <button type="button" class="logo-story-card" data-part="{{ part.id }}" aria-pressed="false">
      <span class="logo-story-label">{{ part.label }}</span>
      <span class="logo-story-copy">{{ part.html }}</span>
      {% if part.acronyms %}
      <span class="visually-hidden">{{ part.acronyms | join: "; " | strip_html }}</span>
      <span class="logo-acronym" data-logo-acronym aria-hidden="true">
        {% for acronym in part.acronyms %}
        <span class="logo-acronym-item{% if forloop.first %} is-active{% endif %}">{{ acronym }}</span>
        {% endfor %}
      </span>
      {% endif %}
    </button>
    {% endfor %}
  </div>
</div>
