import json, urllib.request, sys
P = {'sand':'KSC-20260508-PH-AJN01_0080','bags':'KSC-20260508-PH-AJN01_0134','bag2':'KSC-20260508-PH-AJN01_0150','cleanup':'KSC-20170412-PH_SWW01_0002',
 'cleanup2':'KSC-20170412-PH_SWW01_0014','picker':'KSC-20170412-PH_SWW01_0081','kemps_hold':'KSC-20210226-PH-CMS01_0106','kemps_swim':'KSC-20210226-PH-CMS01_0098',
 'kemps_release':'KSC-20210226-PH-CMS01_0087','booster_night':'NHQ20261217_admin_0002','booster_up':'KSC-20261212-PH-SPX_0006','booster_side':'KSC-20261212-PH-SPX_0004',
 'plume':'iss072e220043','padre':'iss064e002736','padre2':'iss063e081502','texas_night':'iss042e241898','glint':'iss058e005915','hatch':'2010-4249'}
out = sys.argv[1]; credits = {}
for k, i in P.items():
    h = [x['href'] for x in json.load(urllib.request.urlopen('https://images-api.nasa.gov/asset/' + urllib.request.quote(i)))['collection']['items']]
    pick = [x for x in h if '~orig.' in x.lower() and x.lower().endswith(('.jpg', '.jpeg'))] or [x for x in h if '~large.' in x.lower()]
    u = pick[0].replace('http://', 'https://').replace(' ', '%20'); urllib.request.urlretrieve(u, f'{out}/{k}.jpg'); credits[k] = {'nasa_id': i, 'url': u}
    print(k, i, flush=True)
json.dump(credits, open(f'{out}/../credits.json', 'w'), indent=1)
