"""Regenerate pinned provider PNG catalogs; python3 scripts/generate-cloud-icons.py ARCHIVE_DIR [aws|google].
Download archive URLs below into ARCHIVE_DIR using the corresponding keys plus .zip.
No network request is performed by this generator. Review new archive digests explicitly.
"""
import base64, hashlib, json, re, struct, sys
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent.parent
SOURCES = {
 'aws': ('https://d1.awsstatic.com/onedam/marketing-channels/website/public/shared/architecture-icon-release/Icon-package_07312026.5846e92413caa21490223536cc97f1269e44fa92.zip', 'd2d166c453526471749d520e0db022c459abef759d2946cf2dd1d1c992dc6526'),
 'gcp': ('https://services.google.com/fh/files/misc/core-products-icons.zip', '6531a10f58bc599c24d9a455d81dd757c1a03c3c43da9cddf639b859c1c1eece'),
 'gcp-categories': ('https://services.google.com/fh/files/misc/category-icons.zip', 'e5bc3abd3527dc2500e9bff7f15870783e2c764129c49b7cd4c1b4e105345002'),
 'gcp-legacy': ('https://services.google.com/fh/files/misc/google-cloud-legacy-icons.zip', 'a6d9d7921758042538b462f03cf64614c2cebd96743b3ed63580a769fc7de3e9'),
}
NAMES = {'GKE':'Google Kubernetes Engine', 'Cloud Spanner':'Spanner', 'pubsub':'Pub/Sub', 'vertexai':'Vertex AI', 'gce':'Compute Engine', 'gke':'Google Kubernetes Engine', 'bigquery':'BigQuery', 'bigtable':'Bigtable', 'firestore':'Firestore', 'memorystore':'Memorystore', 'dataproc':'Dataproc', 'dataflow':'Dataflow', 'AI _ Machine Learning':'AI and Machine Learning'}
ALIASES = {'Google Kubernetes Engine':['GKE','Kubernetes','containers'], 'Amazon EC2':['EC2','virtual machine','server'], 'Amazon Simple Storage Service':['S3','bucket','storage'], 'Compute Engine':['GCE','virtual machine','server'], 'Cloud SQL':['database','SQL'], 'BigQuery':['analytics','database'], 'Pub/Sub':['pubsub','queue','messaging'], 'Amazon RDS':['RDS','database','SQL'], 'Amazon DynamoDB':['database','NoSQL'], 'AWS Lambda':['function','serverless']}

def generate(provider, archive_dir):
 rows=[]; inventory=[]; sources=[]
 for key in (['aws'] if provider=='aws' else ['gcp','gcp-categories','gcp-legacy']):
  url,expected=SOURCES[key]; raw=(archive_dir/(key+'.zip')).read_bytes(); assert hashlib.sha256(raw).hexdigest()==expected, 'Unexpected archive digest: '+key
  sources.append({'archive':key,'url':url,'sha256':expected,'bytes':len(raw)})
  z=ZipFile(archive_dir/(key+'.zip'))
  for path in sorted(z.namelist()):
   if path.startswith('__MACOSX/') or not path.endswith('.png'):continue
   selected=key!='aws' or (path.startswith('Architecture-Service-Icons_') and '/64/' in path and path.endswith('64@5x.png'))
   inventory.append({'archive':key,'path':path,'status':'published' if selected else 'excluded','reason':'' if selected else 'Other resolution, category, resource variant or boundary; not a service-node entry in this release'})
   if not selected:continue
   parts=path.split('/'); legacy=key=='gcp-legacy'
   if key=='aws':
    name=re.sub(r'_64@5x\.png$','',parts[-1]).removeprefix('Arch_').replace('-',' ')
    category=parts[1].removeprefix('Arch_').replace('-',' '); edition='2026-07-31'
   else:
    original=parts[0] if legacy else parts[1]
    name=NAMES.get(original, original.replace('_',' ').replace('-',' ').title() if legacy else original)
    category='Legacy console' if legacy else ('Product categories' if key=='gcp-categories' else 'Core products')
    edition='legacy-console' if legacy else 'current-2026-11-15'
   name=NAMES.get(name,name); data=z.read(path); assert data[:8]==b'\x89PNG\r\n\x1a\n'; width,height=struct.unpack('>II',data[16:24]); assert 0<width*height<=16000000
   digest=hashlib.sha256(data).hexdigest(); slug=re.sub('[^a-z0-9]+','-',name.lower()).strip('-')
   rows.append({'id':f'{provider}/{edition}/{category.lower().replace(" ","-")}/{slug}', 'provider':'AWS' if provider=='aws' else 'Google Cloud','name':name,'category':category,'edition':edition,'legacy':legacy,'aliases':ALIASES.get(name,[]),'sha256':digest,'pixelWidth':width,'pixelHeight':height,'byteLength':len(data),'sourceUrl': 'https://aws.amazon.com/architecture/icons/' if key=='aws' else 'https://cloud.google.com/icons','sourcePath':path,'image':'data:image/png;base64,'+base64.b64encode(data).decode()})
 rows.sort(key=lambda r:(r['legacy'],r['category'],r['name'],r['id'])); assert len({r['id'] for r in rows})==len(rows)
 target=ROOT/f'src/features/cloud-icons/{provider}Icons.json'
 target.write_text(json.dumps(rows,ensure_ascii=False,separators=(',',':'))+'\n')
 evidence=ROOT/'docs/software-design/yubu-visual-canvas/icon-library/verification'; evidence.mkdir(exist_ok=True)
 (evidence/f'{provider}-inventory.json').write_text(json.dumps({'sources':sources,'publishedCount':len(rows),'publishedBytes':sum(r['byteLength'] for r in rows),'items':inventory},indent=2)+'\n')
 print(provider,len(rows),'PNGs',sum(r['byteLength'] for r in rows),'bytes')

if __name__=='__main__':
 for provider in ([sys.argv[2]] if len(sys.argv)>2 else ['aws','google']):generate(provider,Path(sys.argv[1]))
