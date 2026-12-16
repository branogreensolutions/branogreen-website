"""Exercise the release switch and rollback in an isolated temporary filesystem."""
import io, os, pathlib, subprocess, tarfile, tempfile
source=pathlib.Path('deploy/release.sh').read_text()
with tempfile.TemporaryDirectory() as folder:
 root=pathlib.Path(folder); base=root/'releases'; legacy=root/'legacy'; mocks=root/'bin'
 (base/'releases').mkdir(parents=True);legacy.mkdir();mocks.mkdir()
 (base/'current').symlink_to(legacy)
 (legacy/'.env.local').write_text('TEST_SETTING=retained\n')
 script=root/'release.sh'
 source=source.replace('[[ $(id -un) == branogreen ]]','[[ $(id -un) == "'+subprocess.check_output(['id','-un'],text=True).strip()+'" ]]').replace('base=/opt/branogreen-releases','base='+str(base)).replace('legacy=/opt/branogreen-website','legacy='+str(legacy))
 script.write_text(source)
 for name,body in {
 'sudo':'#!/bin/sh\nexit 0\n',
 'sleep':'#!/bin/sh\nexit 0\n',
 'curl':'#!/bin/sh\n[ "${FAIL_HEALTH:-0}" = 0 ] || exit 22\ncat "$MOCK_BASE/current/public/deployment-version.txt"\n',
 }.items():
  p=mocks/name;p.write_text(body);p.chmod(0o755)
 env=dict(os.environ,PATH=str(mocks)+':'+os.environ['PATH'],MOCK_BASE=str(base))
 def archive(sha):
  out=io.BytesIO()
  with tarfile.open(fileobj=out,mode='w:gz') as tar:
   for path,text in {'.next/BUILD_ID':'build','node_modules/next/dist/bin/next':'stub','public/deployment-version.txt':sha+'\n'}.items():
    data=text.encode();info=tarfile.TarInfo(path);info.size=len(data);tar.addfile(info,io.BytesIO(data))
  return out.getvalue()
 first='a'*40;second='b'*40
 p=subprocess.run(['bash',str(script),first,'1-1'],input=archive(first),env=env,capture_output=True)
 assert p.returncode==0,p.stderr
 successful=(base/'current').resolve()
 assert successful==base/'releases'/f'{first}-1-1'
 assert (successful/'.env.local').resolve()==legacy/'.env.local'
 assert (base/'previous-release').read_text().strip()==str(legacy)
 p=subprocess.run(['bash',str(script),second,'2-1'],input=archive(second),env=dict(env,FAIL_HEALTH='1'),capture_output=True)
 assert p.returncode!=0
 assert (base/'current').resolve()==successful,'Failed release was not rolled back'
 p=subprocess.run(['bash',str(script),'bad-sha','3-1'],input=b'',env=env,capture_output=True)
 assert p.returncode==2
 assert (legacy/'.env.local').read_text()=='TEST_SETTING=retained\n'
 print('PASS: successful switch, dotenv preservation, failed-health rollback, invalid SHA rejected.')
