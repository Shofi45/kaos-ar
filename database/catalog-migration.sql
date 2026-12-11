begin;

alter table public.products
  add column if not exists catalog_slug text;

update public.products
set catalog_slug = 'jersey',
    category = 'Lainnya'
where lower(btrim(coalesce(category, ''))) = 'jersey'
  and (catalog_slug is null or catalog_slug = '');

update public.products
set catalog_slug = 'kaos-sablon',
    category = 'Lainnya'
where lower(btrim(coalesce(category, ''))) = 'apparel'
  and (catalog_slug is null or catalog_slug = '');

create index if not exists products_catalog_category_idx
  on public.products (catalog_slug, category);

insert into public.site_content as current_content (key, data, updated_at)
values (
  'catalogs',
  '{
    "list": [
      {
        "slug": "jersey",
        "name": "Jersey",
        "description": "Jersey olahraga, game, dan komunitas.",
        "categories": [
          "Mancing",
          "TNI / Militer",
          "Racing",
          "Kicau Mania",
          "Lebaran / Seragam",
          "Futsal / Sepak Bola",
          "Basket",
          "Esport / Gaming",
          "Taekwondo / Silat",
          "Akuatik",
          "MTB",
          "Senam",
          "Badminton",
          "Voli",
          "Komunitas",
          "Lainnya"
        ]
      },
      {
        "slug": "kaos-sablon",
        "name": "Kaos Sablon",
        "description": "Kaos sablon untuk kebutuhan harian dan komunitas.",
        "categories": ["Lainnya"]
      }
    ]
  }'::jsonb,
  now()
)
on conflict (key) do update
set data = jsonb_set(
  coalesce(current_content.data, '{}'::jsonb),
  '{list}',
  (
    select coalesce(jsonb_agg(merged.item), '[]'::jsonb)
    from (
      select existing.item
      from jsonb_array_elements(
        coalesce(current_content.data->'list', '[]'::jsonb)
      ) as existing(item)
      union all
      select seed.item
      from jsonb_array_elements(excluded.data->'list') as seed(item)
      where not exists (
        select 1
        from jsonb_array_elements(
          coalesce(current_content.data->'list', '[]'::jsonb)
        ) as existing(item)
        where existing.item->>'slug' = seed.item->>'slug'
      )
    ) as merged
  ),
  true
),
updated_at = now();

update public.site_content as current_content
set data = jsonb_set(
  current_content.data,
  '{list}',
  (
    select coalesce(
      jsonb_agg(
        case
          when catalog.item->>'slug' = 'jersey' then
            jsonb_set(
              catalog.item,
              '{categories}',
              (
                select coalesce(
                  jsonb_agg(to_jsonb(categories.category) order by categories.category),
                  '[]'::jsonb
                )
                from (
                  select distinct all_categories.category
                  from (
                    select jsonb_array_elements_text(
                      coalesce(catalog.item->'categories', '[]'::jsonb)
                    ) as category
                    union
                    select jsonb_array_elements_text(
                      '[
                        "Mancing",
                        "TNI / Militer",
                        "Racing",
                        "Kicau Mania",
                        "Lebaran / Seragam",
                        "Futsal / Sepak Bola",
                        "Basket",
                        "Esport / Gaming",
                        "Taekwondo / Silat",
                        "Akuatik",
                        "MTB",
                        "Senam",
                        "Badminton",
                        "Voli",
                        "Komunitas",
                        "Lainnya"
                      ]'::jsonb
                    ) as category
                  ) as all_categories
                ) as categories
              ),
              true
            )
          else catalog.item
        end
      ),
      '[]'::jsonb
    )
    from jsonb_array_elements(
      coalesce(current_content.data->'list', '[]'::jsonb)
    ) as catalog(item)
  ),
  true
),
updated_at = now()
where current_content.key = 'catalogs';

commit;
