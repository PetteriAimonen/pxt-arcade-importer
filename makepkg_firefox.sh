#!/bin/bash


rm -rf firefox-build pxt-arcade-importer-firefox.zip
mkdir firefox-build
cp *.js *.png *.html firefox-build/
jq -f manifest-firefox.jq manifest.json > firefox-build/manifest.json
(cd firefox-build; zip ../pxt-arcade-importer-firefox.zip *)
