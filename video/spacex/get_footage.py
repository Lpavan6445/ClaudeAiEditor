"""Downloads public-domain NASA video b-roll (the ~large rendition) into footage/raw/<key>.mp4."""
import json, sys, urllib.parse, urllib.request
CLIPS = {   # key: (search query, nasa_id prefix)
 'starship6_iss': ('Starship', 'jsc2024m000188'),
 'booster_arrival': ('SpaceX Super Heavy Booster KSC Arrival', 'KSC-20261212-MH-RTD01'),
 'turtles_release': ('Rescued Sea Turtles Arrival at LLF Release at Playalinda Beach', 'KSC-20210226-MH-CSH01'),
 'hatchlings': ('ksc_072110_turtles', 'ksc_072110_turtles'),
 'gulf_laura': ('Gulf of Mexico space station', 'jsc2020m000226'),
 'gulf_milton': ('International Space Station Cameras Capture New Views Of Hurricane Milton', 'jsc2024m000173'),
 'falcon_land': ('SpaceX CLPS IM-1 Isolated Launch and Landing Views', 'KSC-20240215-MH-AJN01'),
 'rocketlab': ('TROPICS Rocket Launch', 'KSC-20230507-MH-RLS01'),
 'rs25': ('rocket engine test', 'SSC_2023-02-22_RS-25'),
 'sls_booster': ('NASA Conducts Space Launch System Rocket Full-Scale Booster Test', 'NASA Conducts Space Launch System Rocket Full-Scale Booster'),
}
want = sys.argv[1:] or list(CLIPS)
for k in want:
    q, pre = CLIPS[k]
    d = json.load(urllib.request.urlopen('https://images-api.nasa.gov/search?media_type=video&q=' + urllib.parse.quote(q)))
    ids = [it['data'][0]['nasa_id'] for it in d['collection']['items'] if it['data'][0]['nasa_id'].startswith(pre)]
    if not ids: print('MISSING', k); continue
    h = [x['href'] for x in json.load(urllib.request.urlopen('https://images-api.nasa.gov/asset/' + urllib.parse.quote(ids[0])))['collection']['items']]
    v = [x for x in h if x.endswith('~large.mp4')] or [x for x in h if x.endswith('~orig.mp4')] or [x for x in h if x.endswith('.mp4')]
    u = urllib.parse.quote(v[0].replace('http://', 'https://'), safe=':/~')
    urllib.request.urlretrieve(u, f'footage/raw/{k}.mp4'); print(k, ids[0], flush=True)
