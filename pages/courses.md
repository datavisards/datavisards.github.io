---
layout: page
title: Courses
permalink: /courses/
---

<h1 class="visually-hidden">Courses</h1>

<p class="lead">Explore the courses offered by us at HKUST.</p>

{% assign level_order = "Postgraduate|Undergraduate" | split: "|" %}
<div class="course-columns">
{% for level in level_order %}
  {% assign level_courses = site.data.courses | where: "level", level %}
  {% if level_courses.size > 0 %}
  {% assign course_order = "" %}
  {% for course in level_courses %}
    {% assign latest = 0 %}
    {% for offering in course.offerings %}
      {% assign key = offering.term_key | plus: 0 %}
      {% if key > latest %}{% assign latest = key %}{% endif %}
    {% endfor %}
    {% assign course_order = course_order | append: latest | append: "-" | append: forloop.index0 | append: "," %}
  {% endfor %}
  {% assign course_order = course_order | split: "," | sort | reverse %}
  <section class="course-column">
    <h2>{{ level }}</h2>
    <div class="course-list">
    {% for token in course_order %}
      {% if token != "" %}
      {% assign course_index = token | split: "-" | last | plus: 0 %}
      {% assign course = level_courses[course_index] %}
      <article class="course-card">
        <h3 class="course-name">
          <span class="course-code">{{ course.code }}</span>
          <span class="course-title">{{ course.title }}</span>
        </h3>
        {% if course.note %}<p class="course-note">{{ course.note }}</p>{% endif %}
        <ul class="course-offerings">
        {% assign offerings = course.offerings | sort: 'term_key' | reverse %}
        {% for offering in offerings %}
          <li>
            <div class="course-offering-main">
              <strong>{{ offering.term }}</strong>
              {% if offering.status == 'upcoming' %}<span class="course-status">Upcoming</span>{% endif %}
            </div>
            {% if offering.tas %}
            <p class="course-tas">TAs: {% for ta in offering.tas %}{{ ta }}{% unless forloop.last %}, {% endunless %}{% endfor %}</p>
            {% endif %}
          </li>
        {% endfor %}
        </ul>
      </article>
      {% endif %}
    {% endfor %}
    </div>
  </section>
  {% endif %}
{% endfor %}
</div>
