"""Verify or rebuild the public skill without including personal study records."""
import argparse
import io
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
folder = root / "skills" / "kaoyan-coach"
downloads = root / "site/public/downloads"
target = downloads / (folder.name + ".zip")
shared = [
    "01_vehicle_basics.ipynb", "02_admission_analysis.ipynb",
    "03_robot_arm.ipynb", "04_cruise_control.ipynb", "top10-history.csv",
]
files = [
    "SKILL.md", "agents/openai.yaml", "references/choices.md",
    "references/labs.md", "assets/学习记录模板.md",
    *("assets/" + name for name in shared),
]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--pack", action="store_true", help="rebuild the public ZIP before checking")
args = parser.parse_args()
contents = {folder.name + "/" + f: (folder / f).read_bytes() for f in files}
for name in shared:
    if (downloads / name).read_bytes() != contents[folder.name + "/assets/" + name]:
        raise SystemExit(f"Skill and guide materials differ: {name}")
if not contents[folder.name + "/SKILL.md"].startswith(b"---\nname: kaoyan-coach\n"):
    raise SystemExit("Check the skill name in SKILL.md")
if args.pack:
    out = io.BytesIO()
    with ZipFile(out, "w") as archive:
        for name in sorted(contents):
            entry = ZipInfo(name)
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, contents[name], compress_type=ZIP_DEFLATED)
    target.write_bytes(out.getvalue())
with ZipFile(target) as archive:
    if sorted(archive.namelist()) != sorted(contents):
        raise SystemExit("Unexpected or missing files in the skill ZIP")
    for name, expected in contents.items():
        if archive.read(name) != expected:
            raise SystemExit(f"ZIP differs from {name}. Run npm run package-coach")
print(f"考研陪练 · 已核验 ZIP 内的 {len(contents)} 个文件与公开源文件一致")
