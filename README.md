# modly-export-blend

Node process untuk Modly: menyimpan mesh sebagai file `.blend` lewat Blender headless.

Pasang di jalur mesh (bukan setelah Add to Scene):

    Image -> Generate Mesh -> Export .blend -> Add to Scene

Butuh Blender 3.2+ terpasang. Lokasi Blender dicari otomatis; atau set variabel
lingkungan `BLENDER_PATH` ke file blender.exe.

Hasil ada di folder `Exports` dalam workspace Modly.
