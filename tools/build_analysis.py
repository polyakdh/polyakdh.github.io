#!/usr/bin/env python3
"""출제 분석 페이지 데이터 만들기.
사용: python3 tools/build_analysis.py <R드라이브를_가져온_폴더> <저장소_폴더>
  - <R>/<지점>/완성본/<학교학년 과목 학기시험>/ 아래 02_요약카드/요약카드.png, 01_적중카드/*.png, 06_블로그/블로그글.txt 를 읽음
  - 분석지 PDF(03_분석리포트)는 읽지도 올리지도 않음 (상담용 비공개)
  - <저장소>/analysis/img/<id>/ 에 webp, <저장소>/analysis/data.js 갱신 (기존 항목은 유지, 같은 id는 새로 덮음)
"""
import sys, os, re, json, hashlib, glob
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
        items[iid] = dict(id=iid, branch=BR[br], school=school, grade=int(grade), level=level, subject=subj,
                          term=f"{yr} {sem}학기 {exam.replace('기말','기말고사').replace('중간','중간고사')}",
                          hits=hl, **info)
        n_new += 1
lst = sorted(items.values(), key=lambda x: (x["branch"], x["level"] != "고", x["school"], x["grade"]))
open(dpath, "w", encoding="utf-8").write("/* 자동 생성: tools/build_analysis.py */\nwindow.ANALYSIS=" + json.dumps(lst, ensure_ascii=False) + ";\n")
print("처리", n_new, "건 / 전체", len(lst), "건")
