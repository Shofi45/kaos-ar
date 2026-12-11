insert into public.site_content as current_content (key, data, updated_at)
values (
  'kain_showcase',
  '{
    "title": "Jenis-jenis Kain Jersey",
    "list": [
      {
        "id": "milano",
        "name": "Milano 160 GSM",
        "description": "Kain Milano dengan berat 160 GSM. Karakter bahan dapat berbeda sesuai spesifikasi produksi.",
        "extra_cost": 0,
        "image_url": "",
        "image_path": ""
      },
      {
        "id": "milano-190gsm",
        "name": "Milano 190 GSM",
        "description": "Varian kain Milano dengan berat 190 GSM. Karakter bahan dapat berbeda sesuai spesifikasi produksi.",
        "extra_cost": 0,
        "image_url": "",
        "image_path": ""
      },
      {
        "id": "waffle",
        "name": "Waffle",
        "description": "Kain dengan tekstur permukaan menyerupai pola waffle. Karakter bahan dapat berbeda sesuai spesifikasi produksi.",
        "extra_cost": 0,
        "image_url": "",
        "image_path": ""
      },
      {
        "id": "embos-topo",
        "name": "Embos Topo",
        "description": "Kain dengan motif timbul menyerupai garis kontur, memberi detail tekstur pada permukaannya.",
        "extra_cost": 0,
        "image_url": "",
        "image_path": ""
      },
      {
        "id": "bintik",
        "name": "Bintik",
        "description": "Kain dengan tekstur atau motif titik-titik kecil yang tampak pada permukaan bahan.",
        "extra_cost": 0,
        "image_url": "",
        "image_path": ""
      },
      {
        "id": "air-walk",
        "name": "Air Walk",
        "description": "Kain bertekstur ringan dengan tampilan sporty. Komposisi dan ketebalan mengikuti bahan yang digunakan.",
        "extra_cost": 0,
        "image_url": "",
        "image_path": ""
      }
    ]
  }'::jsonb,
  now()
)
on conflict (key) do update
set data = jsonb_set(
  jsonb_set(
    coalesce(current_content.data, '{}'::jsonb),
    '{title}',
    excluded.data->'title',
    true
  ),
  '{list}',
  (
    select coalesce(jsonb_agg(merged.item), '[]'::jsonb)
    from (
      select existing.item
      from jsonb_array_elements(
        coalesce(current_content.data->'list', '[]'::jsonb)
      ) as existing(item)
      where existing.item->>'id' is distinct from 'milano'
      union all
      select existing.item || jsonb_build_object(
        'name', 'Milano 160 GSM',
        'description', 'Kain Milano dengan berat 160 GSM. Karakter bahan dapat berbeda sesuai spesifikasi produksi.'
      )
      from jsonb_array_elements(
        coalesce(current_content.data->'list', '[]'::jsonb)
      ) as existing(item)
      where existing.item->>'id' = 'milano'
      union all
      select seed.item
      from jsonb_array_elements(excluded.data->'list') as seed(item)
      where not exists (
        select 1
        from jsonb_array_elements(
          coalesce(current_content.data->'list', '[]'::jsonb)
        ) as existing(item)
        where existing.item->>'id' = seed.item->>'id'
      )
    ) as merged
  ),
  true
),
updated_at = now();
