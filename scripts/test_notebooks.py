"""在独立 Jupyter 内核中分别运行原版和填好练习的副本。"""
import base64
import json
import os
import sys
import tempfile
from pathlib import Path
from zipfile import ZipFile

import nbformat
from nbclient import NotebookClient

downloads = Path(__file__).resolve().parents[1] / "site/public/downloads"
# 仅在内存副本里填写答案，确认学生实际作答也能通过自检。
answers = {
    "try-energy": {"ratio = None": "ratio = kinetic_joules(1500, 72) / kinetic_joules(1500, 36)"},
    "try-screen": {"return None": "return [t for t, temp in zip(times, temps) if temp >= limit]"},
    "try-iqr": {"my_iqr = None": "my_iqr = q3 - q1"},
    "try-change": {"my_change = None": "my_change = median.diff()"},
    "try-pose": {"my_a = None": "my_a = 90", "my_b = None": "my_b = -90"},
    "try-reach": {"return None": "return lower - eps <= r <= upper + eps"},
    "cruise-first-try": {"return None": "return max(0, v + DT * (force - B*v - M*G*slope) / M)"},
    "cruise-tune-try": {"my_ki = None": "my_ki = 100"},
}


def run(path, work, filled):
    nb = nbformat.read(path, as_version=4)
    nbformat.validate(nb)
    cells = [c for c in nb.cells if c.cell_type == "code"]
    assert all(not c.outputs and c.execution_count is None for c in cells)
    tasks = [c for c in cells if "TODO" in c.source]
    assert len(tasks) == 2
    if filled:
        for cell in tasks:
            for old, new in answers[cell.id].items():
                assert cell.source.count(old) == 1
                cell.source = cell.source.replace(old, new)
    NotebookClient(nb, kernel_name="guide-python", timeout=120).execute(cwd=str(work))
    assert all(c.execution_count is not None for c in cells)
    outputs = [o for c in cells for o in c.outputs]
    plots = [o.data["image/png"] for o in outputs if "image/png" in o.get("data", {})]
    assert len(plots) == (0 if path.name.startswith("01") else 1), path
    log = "".join(o.get("text", "") for o in outputs)
    if path.name.startswith("02"):
        assert ("当前目录中的" if filled else "内置 CSV 快照") in log
    print(path.name, "作答" if filled else "原版", len(cells), "个代码单元，图", len(plots), flush=True)
    if os.getenv("NOTEBOOK_OUTPUT"):
        out = Path(os.environ["NOTEBOOK_OUTPUT"])
        out.mkdir(exist_ok=True, parents=True)
        name = path.stem + ("-filled" if filled else "")
        (out / (name + ".txt")).write_text(log, encoding="utf8")
        for i, image in enumerate(plots):
            (out / f"{name}-{i}.png").write_bytes(base64.b64decode(image))


if __name__ == "__main__":
    paths = sorted(downloads.glob("0*.ipynb"))
    assert len(paths) == 4
    with ZipFile(downloads / "python-starter.zip") as archive:
        assert archive.testzip() is None
        for file in [*paths, downloads / "top10-history.csv"]:
            assert archive.read(file.name) == file.read_bytes()
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        kernel = root / "kernels/guide-python"
        kernel.mkdir(parents=True)
        spec = {"argv": [sys.executable, "-m", "ipykernel_launcher", "-f", "{connection_file}"],
                "display_name": "Guide Python", "language": "python"}
        (kernel / "kernel.json").write_text(json.dumps(spec), encoding="utf8")
        os.environ.update(JUPYTER_PATH=tmp, MPLCONFIGDIR=str(root / "mpl"),
                          MPLBACKEND="module://matplotlib_inline.backend_inline",
                          IPYTHONDIR=str(root / "ipython"), JUPYTER_RUNTIME_DIR=str(root / "runtime"))
        for filled in [False, True]:
            for path in paths:
                with tempfile.TemporaryDirectory(dir=root) as work:
                    if filled and path.name.startswith("02"):
                        (Path(work) / "top10-history.csv").write_bytes((downloads / "top10-history.csv").read_bytes())
                    run(path, work, filled)
