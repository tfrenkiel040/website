---
# Feel free to add content and custom Front Matter to this file.
# To modify the layout, see https://jekyllrb.com/docs/themes/#overriding-theme-defaults

layout: home
list_title: Recent posts  # Custom title for the blog posts section
description: "Thomas Frenkiel — Product Manager at Funnel in Stockholm. Writing about SEO, growth, product management, AI, and small web tools."
---

<h1 class="sr-only">Thomas Frenkiel</h1>

<div class="cf mb4"> <!-- cf is used to contain floats, mb4 adds margin bottom -->
    <div class="fl w-70 pa2 pr4">
        <p>Hi, I'm Thomas. I'm a Product Manager at Funnel, the creator of the <a class="aside-link" href="/catfood-calculator-v2/">Cat Food Calculator</a>, and father of a girl. I live in Stockholm.</p>
        <p>The small tools I build are in <a class="aside-link" href="/aside/">Aside</a>.</p> 
    </div>
    <div class="fl w-30 pa2 pl3">
        <picture>
            <source srcset="{{ '/assets/images/2024pf.webp' | relative_url }}" type="image/webp">
            <img src="{{ '/assets/images/2024pf.jpg' | relative_url }}" alt="Thomas Frenkiel" width="500" height="500" fetchpriority="high" decoding="async" class="w-100 h-auto db center">
        </picture>
    </div>
</div>

<div class="recent-posts-section">
<!-- The recent posts list will be rendered after this point by the home layout -->
</div>
