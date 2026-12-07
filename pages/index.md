---
layout: page
title: Home
class: home
permalink: /
---

{% assign lab = site.data.lab %}
{% assign recent_years = site.publications | group_by: 'year' | sort: 'name' | reverse %}
{% assign recent_news = site.data.news | sort: 'date' | reverse %}

<header class="home-hero">
  <div class="home-hero-text">
    <p class="home-hero-greeting">
      <strong>Hi there! <span aria-hidden="true">👋</span></strong>
      We are a young research lab at&nbsp;<a href="{{ lab.links.institution }}">HKUST</a>,
      <span class="home-hero-greeting-line">directed by <a href="{{ lab.faculty_pi.url }}">Dr.&nbsp;Arpit&nbsp;Narechania</a>.</span>
    </p>
    <h1 class="home-hero-title">We design and evaluate tools that help people collaborate with one another and with AI on data&#8209;driven analysis and decision&#8209;making, across domains.</h1>
  </div>
  {% include hero-network.html people=site.data.people.core hub=lab.faculty_pi.name %}
  {% include strands.html class="home-hero-strands" %}
</header>

<section class="home-research" id="research" aria-labelledby="research-heading">
  <div class="home-section-heading">
    <h2 id="research-heading">Research areas</h2>
  </div>
  <div class="theme-grid">
    {% for theme in site.data.research %}
    <article class="theme-card{% if theme.color %} theme-{{ theme.color }}{% endif %}{% if theme.placeholder %} theme-card-placeholder{% endif %}"{% if theme.placeholder %} aria-hidden="true"{% endif %}>
      {% if theme.title %}<h3>{{ theme.title }}</h3>{% endif %}
      {% if theme.description %}<p>{{ theme.description }}</p>{% endif %}
      {% if theme.projects %}
      <div class="theme-projects">
        {% for project in theme.projects %}
        <a href="{{ project.url | relative_url }}">{{ project.label }}</a>
        {% endfor %}
      </div>
      {% endif %}
    </article>
    {% endfor %}
  </div>
</section>

<div class="home-latest-grid">
  <section>
    <div class="home-section-heading">
      <h2>Recent publications</h2>
      <a class="see-all" href="{{ '/publications/' | relative_url }}">All publications →</a>
    </div>
    <div class="home-publications">
    {% assign recent_count = 0 %}
    {% for year_group in recent_years %}
      {% assign year_publications = year_group.items | sort: 'title' %}
      {% assign year_publications = year_publications | sort: 'month' | reverse %}
      {% for pub in year_publications %}
        {% if recent_count < 5 %}
      {% include publication-compact.html pub=pub %}
          {% assign recent_count = recent_count | plus: 1 %}
        {% endif %}
      {% endfor %}
    {% endfor %}
    </div>
  </section>

  <section>
    <div class="home-section-heading">
      <h2>Recent news</h2>
      <a class="see-all" href="{{ '/news/' | relative_url }}">All news →</a>
    </div>
    {% assign shown_news = 0 %}
    {% assign prev_month = '' %}
    {% assign distinct_months = 0 %}
    {% for item in recent_news %}
      {% assign month_key = item.date | date: '%Y-%m' %}
      {% if month_key != prev_month %}
        {% assign distinct_months = distinct_months | plus: 1 %}
        {% if distinct_months > 3 %}{% break %}{% endif %}
        {% unless prev_month == '' %}</div></section>{% endunless %}
    <section class="news-month">
      <time class="news-month-label" datetime="{{ month_key }}">{{ item.date | date: "%b %Y" }}</time>
      <div class="news-month-items">
        {% assign prev_month = month_key %}
      {% endif %}
      {% include news-item.html item=item %}
      {% assign shown_news = shown_news | plus: 1 %}
    {% endfor %}
    {% if shown_news > 0 %}</div></section>{% endif %}
    {% if shown_news == 0 %}
    <p class="home-empty">No news yet.</p>
    {% endif %}
  </section>
</div>