"""PDF helper for research agents.
  python -I pdfpage.py info  <file.pdf>                 -> page count + first words of every page
  python -I pdfpage.py text  <file.pdf> <page> [page2]  -> layout text of a page range (1-based)
  python -I pdfpage.py png   <file.pdf> <page> <out.png> [scale=2.0] [crop=l,t,r,b as fractions 0..1]
Render a page to PNG and open it with the Read tool to read tables whose text extraction is jumbled.
"""
import site
import sys

sys.path.append(site.getusersitepackages())  # run with -I: user site is off by default
import pypdfium2 as pdfium  # noqa: E402

def main():
    cmd, path = sys.argv[1], sys.argv[2]
    pdf = pdfium.PdfDocument(path)
    n = len(pdf)
    if cmd == 'info':
        print(f'pages: {n}')
        for i in range(n):
            t = pdf[i].get_textpage().get_text_range()
            print(f'--- p{i+1}: {" ".join(t.split())[:160]}')
    elif cmd == 'text':
        a = int(sys.argv[3]); b = int(sys.argv[4]) if len(sys.argv) > 4 else a
        for i in range(a, min(b, n) + 1):
            print(f'===== page {i} =====')
            print(pdf[i-1].get_textpage().get_text_range())
    elif cmd == 'png':
        page = pdf[int(sys.argv[3]) - 1]
        out = sys.argv[4]
        scale = float(sys.argv[5]) if len(sys.argv) > 5 else 2.0
        img = page.render(scale=scale).to_pil()
        if len(sys.argv) > 6:
            l, t, r, b = [float(x) for x in sys.argv[6].split(',')]
            w, h = img.size
            img = img.crop((int(l*w), int(t*h), int(r*w), int(b*h)))
        img.save(out)
        print(f'saved {out} {img.size}')
    else:
        print(__doc__)

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    main()
