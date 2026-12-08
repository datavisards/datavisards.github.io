---
layout: page
title: Logo
permalink: /logo/
class: logo
description: The DataVisards logo, its short name, and what each part stands for.
hint: Hover a part of either logo, or the description below, to highlight it.
parts:
  - id: word
    label: DataVisards
    html: Our full name is DataVisards (“Visards” for short, once we have been introduced). “Vis” as in visualization, plus “wizards”. The letters can stand for many things, or for nothing at all. Here are a few we like.
    acronyms:
      - <b>Vis</b>ualization & <b>A</b>I <b>R</b>esearch & <b>D</b>evelopment
      - <b>Vis</b>ual <b>A</b>nalytics for <b>R</b>easoning with <b>D</b>ata
      - <b>Vis</b>ionary, <b>A</b>ccessible, <b>R</b>igorous & <b>D</b>elightful
  - id: lines
    label: The hat
    html: The A is a wizard's hat woven from four strands. Three curves cross at its brim, red, green and orange. We start with <i>data</i> (obviously!), <i>people</i> (and their backgrounds and tasks), and <i>compute</i> (which matters more every year as AI grows). The blue outline wrapped around them is the <i>design</i>, where novel user interfaces bring the other three together.
  - id: cursor
    label: The <span class="logo-label-mark">wand</span>
    html: The <i>i</i> is a wand, and the golden <i>cursor</i> where its dot (the tittle) would be is the spell. We craft the wand, which takes a little magic of its own, and you cast the spell (i.e. interact). You click, speak, touch, gesture, or think, and something happens. That moment is what we design for.
  - id: logo
    label: The mark
    html: The hat on its own, for square and tiny spaces like profile pictures and favicons, wherever our name already sits next to it. The cursor stays behind with the wand, so the spell only appears where the name is written.
---

<h1 class="visually-hidden">Logo</h1>

<p class="lead">Our lab builds tools that help people see patterns in data, interact with technology, and reason about complex decisions. Our logo attempts to showcase that in one picture.</p>

<div class="logo-explorer" data-logo-explorer>
  <div class="logo-stage">
    <div class="logo-stage-item">
      <p class="logo-tile-name">Mark</p>
      <figure class="logo-tile logo-tile--icon" data-part="logo">
        <div class="logo-figure" data-logo-mark="{{ '/assets/images/logos/logo.html' | relative_url }}">
          <img src="{{ '/assets/images/logos/logo.svg' | relative_url }}" alt="DataVisards mark">
        </div>
      </figure>
    </div>
    <div class="logo-stage-item">
      <p class="logo-tile-name">Short name</p>
      <figure class="logo-tile logo-tile--wordmark">
        <div class="logo-figure" data-logo-mark="{{ '/assets/images/logos/logo-visards.html' | relative_url }}">
          <img class="logo-img-light" src="{{ '/assets/images/logos/logo-visards.svg' | relative_url }}" alt="Visards">
          <img class="logo-img-dark" src="{{ '/assets/images/logos/logo-visards-dark.svg' | relative_url }}" alt="Visards">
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
