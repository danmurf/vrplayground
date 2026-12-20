# Rebuilding the skyline

The checked-in assets run without a build. To regenerate them on Linux, use Python 3.12 with NumPy, Shapely, pyproj, Pillow and mapbox-earcut. Run the following from the repository root. The intermediate downloads stay outside the served directory.

```sh
tools="$PWD/manhattan/tools"
mkdir -p ../skyline-data
cd ../skyline-data
base=https://raw.githubusercontent.com/rolyatmax/nyc-buildings/master/models
curl -fL "$base/DA12_3D_Buildings.linearrings.gz" -o city.gz
curl -fL "$base/DA13_3D_Buildings.linearrings.gz" -o city2.gz
curl -fL https://raw.githubusercontent.com/anchitjaincfa/manhattan-3d/main/data/manhattan_payload.json -o ny.json
curl -fL https://raw.githubusercontent.com/dwillis/nyc-maps/master/boroughs.geojson -o boroughs
g++ -O3 -shared -fPIC "$tools/raster.cpp" -o raster.so
python3 "$tools/build.py"
python3 "$tools/build.py" --plank
```

The city surveys use New York Long Island State Plane feet (EPSG 2263). The script rotates the converted coordinates to match the Midtown street grid. The camera floor is the surveyed top level at about 275.12 m elevation, roughly 257 m above local street level. Scene X runs along the cross streets toward the East River. Positive Z points downtown.

The exporter renders depth maps from ten samples across the deck to discard enclosed and distant hidden surfaces. The default city.bin.gz only covers the terrace viewpoints. The --plank option produces plank.bin.gz from the same inputs. It uses 15 samples around the board and service roof, retaining nearby triangles within 240 m to support leaning. That scene places the camera floor at elevation 149.16 m, just above the surveyed roof, and the street at about 19 m. Both exports share the same shadow map and shoreline. Allowing flight or travel beyond the railings could expose holes. The compressed triangle list stores three vertices per face, each containing four little-endian signed 16-bit values. XYZ uses 0.1 m steps, or 0.5 m when bit 8 in the fourth value is set. The low byte selects the facade material. The accompanying shadow map stores sunset depth in decimetres split across red and green. If you move the light, update its projection in both the exporter and the shaders.
