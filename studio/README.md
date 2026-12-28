# Studio

The scenes behind the pictures in `public/art`. The shapes come straight from `lib/mark.ts`, so the sculpture is always the real logo.

```bash
python3.13 -m venv v
v/bin/pip install bpy==5.2.6 pillow scipy shapely
PATH="$PWD/v/bin:$PATH" ./render.sh
```

It takes about two hours on four processor cores. You only need it to change a picture.

| File | What it makes |
| --- | --- |
| `mark.py` | The logo in oak and brass |
| `services.py`, `cams.py` | One shape per service |
| `full.py` | Those pictures, once per lamp |
| `work.py` | The close-up and the three studio pictures. `ledger.png` is the screen in the first one |
| `seq.py` | The logo assembling itself, 72 frames |
| `pack.py` | Turns the results into the files the site loads |
