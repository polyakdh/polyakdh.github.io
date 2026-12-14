#!/usr/bin/env python3
"""출제 분석 페이지 데이터 만들기.
사용: python3 tools/build_analysis.py <R드라이브를_가져온_폴더> <저장소_폴더>
  - <R>/<지점>/완성본/<학교학년 과목 학기시험>/ 아래 02_요약카드/요약카드.png, 01_적중카드/*.png, 06_블로그/블로그글.txt 를 읽음
  - 분석지 PDF(03_분석리포트)는 숫자(판정별·자료별 배점)만 읽고, 파일 자체는 올리지 않음 (상담용 비공개)
  - 06_블로그/02_적중지도.png 가 있으면 적중 지도 그림으로 씀
  - <저장소>/analysis/img/<id>/ 에 webp, <저장소>/analysis/data.js 갱신 (기존 항목은 유지, 같은 id는 새로 덮음)
"""
import sys, os, re, json, hashlib, glob, subprocess
from PIL import Image
src, repo = sys.argv[1], sys.argv[2]
out = os.path.join(repo, "analysis"); os.makedirs(os.path.join(out, "img"), exist_ok=True)
dpath = os.path.join(out, "data.js")
items = {}
if os.path.exists(dpath):
    t = open(dpath, encoding="utf-8").read()
    m = re.search(r"window\.ANALYSIS\s*=\s*(\[.*\]);", t, re.S)
    if m:
        for it in json.loads(m.group(1)): items[it["id"]] = it
BR = {"월성": "wolseong", "침산": "chimsan", "대천": "daecheon"}
def webp(p, o, w=900):
    im = Image.open(p).convert("RGB"); im.thumbnail((w, w * 2), Image.LANCZOS); im.save(o, "WEBP", quality=80, method=6)
def num(x):
    try: return float(x)
    except: return None
def read_pdf(path, twin):
    out = {}
    try: t = subprocess.run(["pdftotext", "-layout", path, "-"], capture_output=True, text=True, timeout=60).stdout
    except Exception: return out
    L = t.splitlines()
    # 판정별 배점: 완전적중 · 적중 · 범위내
    for i, l in enumerate(L):
        if "판정별 배점" in l and i + 1 < len(L):
            nx = L[i + 1]
            a = re.search(r"완전적중\s*([\d.]+)", nx); b = re.search(r"(?<!완전)적중\s*([\d.]+)", nx); c = re.search(r"범위내\s*([\d.]+)", nx)
            nums = [num(x) for x in re.findall(r"[\d.]+", nx)]
            full = num(a.group(1)) if a else (num(twin) if twin else (nums[0] if nums else None))
            hit = num(b.group(1)) if b else (nums[1] if len(nums) > 1 else None)
            if full is not None and hit is not None:
                rng = num(c.group(1)) if c else round(max(0.0, 100 - full - hit), 1)
                out["judge"] = {"full": full, "hit": hit, "range": rng}
            break
    # 대비 자료별 배점 → 직전보강 / 학원 교재 / 모의평가 / 다룬 범위
    for i, l in enumerate(L):
        if "대비 자료별 배점" in l:
            col = l.index("대비 자료별 배점") - 4
            src = {"jb": 0.0, "book": 0.0, "mock": 0.0, "range": 0.0}
            for r in L[i + 1:i + 16]:
                part = r[col:] if len(r) > col else ""
                m = re.search(r"(\S.*?)\s+([\d.]+)점\s*$", part)
                if not m: continue
                lab, v = m.group(1), num(m.group(2))
                if v is None: continue
                if "직전보강" in lab: src["jb"] += v
                elif "범위" in lab and "쌍둥이" in lab: src["range"] += v
                elif "평가" in lab: src["mock"] += v
                else: src["book"] += v
            if sum(src.values()) > 0:
                out["src"] = {k: round(v, 1) for k, v in src.items()}
            break
    return out
n_new = 0
for br in BR:
    for d in sorted(glob.glob(os.path.join(src, br, "완성본", "*"))):
        if not os.path.isdir(d): continue
        name = os.path.basename(d)
        summ = os.path.join(d, "02_요약카드", "요약카드.png")
        if not os.path.exists(summ): continue
        m = re.match(r"(\S+?)(\d)\s+(.+?)\s+(\d{4})-(\d)학기(\S+)$", name)
        if not m: print("이름 형식 다름, 건너뜀:", name); continue
        school, grade, subj, yr, sem, exam = m.groups()
        level = "중" if school.endswith("중") else ("고" if school.endswith("고") else "")
        iid = hashlib.md5((br + "/" + name).encode()).hexdigest()[:10]
        idir = os.path.join(out, "img", iid); os.makedirs(idir, exist_ok=True)
        webp(summ, os.path.join(idir, "s.webp"))
        hits = sorted(glob.glob(os.path.join(d, "01_적중카드", "적중*.png")))
        hl = []
        for i, h in enumerate(hits[:3]):
            webp(h, os.path.join(idir, f"h{i+1}.webp"))
            hl.append(re.sub(r"^적중\d_", "", os.path.splitext(os.path.basename(h))[0]))
        blog = os.path.join(d, "06_블로그", "블로그글.txt")
        info = {}
        if os.path.exists(blog):
            t = open(blog, encoding="utf-8", errors="ignore").read()
            r = re.search(r"시험 범위는 (.+?)(?:였|이었)습니다", t); info["range"] = r.group(1) if r else ""
            r = re.search(r"=\s*(\d+)문항", t); info["total"] = int(r.group(1)) if r else None
            r = re.search(r"(\d+)개 \(([\d.]+)점\)", t)
            if r: info["twin"] = int(r.group(1)); info["twinPts"] = r.group(2)
            r = re.search(r"100점 중 ([\d.]+)점", t); info["covered"] = r.group(1) if r else None
        # 적중 지도 그림
        mp = os.path.join(d, "06_블로그", "02_적중지도.png")
        info["map"] = False
        if os.path.exists(mp):
            webp(mp, os.path.join(idir, "m.webp")); info["map"] = True
        # 분석지 PDF 에서 숫자만 읽기
        pdfs = glob.glob(os.path.join(d, "03_분석리포트", "*.pdf"))
        if pdfs:
            info.update(read_pdf(pdfs[0], info.get("twinPts")))
        items[iid] = dict(id=iid, branch=BR[br], school=school, grade=int(grade), level=level, subject=subj,
                          term=f"{yr} {sem}학기 {exam.replace('기말','기말고사').replace('중간','중간고사')}",
                          hits=hl, **info)
        n_new += 1
lst = sorted(items.values(), key=lambda x: (x["branch"], x["level"] != "고", x["school"], x["grade"]))
open(dpath, "w", encoding="utf-8").write("/* 자동 생성: tools/build_analysis.py */\nwindow.ANALYSIS=" + json.dumps(lst, ensure_ascii=False) + ";\n")
print("처리", n_new, "건 / 전체", len(lst), "건")
