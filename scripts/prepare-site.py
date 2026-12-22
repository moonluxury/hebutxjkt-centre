"""Validate local HTML links and copy only public website files for deployment."""

import argparse
from html.parser import HTMLParser
from pathlib import Path
import shutil
from urllib.parse import unquote, urlsplit


class LocalLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = set()

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name not in {"src", "href"} or not value:
                continue
            url = urlsplit(value)
            if not url.scheme and not url.netloc and url.path:
                self.paths.add(unquote(url.path))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", default="_site", help="A new output directory")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    output = (root / args.output).resolve()
    if output.exists():
        raise SystemExit(f"Output already exists; choose a new directory: {output}")
    if any(output.is_relative_to(root / name) for name in ["assets", "js", "styles", "software"]):
        raise SystemExit("Output must be outside the website's source directories")

    entries = ["index.html", "favicon.ico", "assets", "js", "styles"]
    for name in entries:
        path = root / name
        valid = path.is_file() if name in {"index.html", "favicon.ico"} else path.is_dir()
        if not valid:
            raise SystemExit(f"Missing website file or directory: {name}")

    software = root / "software/dist"
    if not (software / "index.html").is_file():
        raise SystemExit("Build the software page first: npm --prefix software run build")

    missing = []
    count = 0
    for folder in (root, software):
        links = LocalLinks()
        links.feed((folder / "index.html").read_text(encoding="utf-8-sig"))
        count += len(links.paths)
        for name in sorted(links.paths):
            path = (folder / name).resolve()
            if not path.is_relative_to(folder) or not path.is_file():
                missing.append(str(folder / name))
    if missing:
        raise SystemExit("Broken local links:\n" + "\n".join(missing))

    output.mkdir(parents=True)
    for name in entries:
        source = root / name
        if source.is_dir():
            shutil.copytree(source, output / name)
        else:
            shutil.copy2(source, output / name)
    shutil.copytree(software, output / "software")
    (output / ".nojekyll").touch()
    print(f"Checked {count} local links. Website prepared in {output}")


if __name__ == "__main__":
    main()
