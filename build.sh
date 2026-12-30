#!/bin/bash
set -e

# this script's parent directory
cd "$(dirname "$0")"
parentDir=$(pwd)

rm -rf output
mkdir output
cd output

cp "${parentDir}/src/info.plist.xml" ./info.plist

echo "Generating icons ..."
[ ! -d icons ] && mkdir icons
cd icons
node "${parentDir}/lib/genicons.js"
cd ..
cp icons/beer_mug.png ./icon.png

echo "Creating emoji pack ..."
cd "${parentDir}"
node ./lib/genpack.js

echo "Building the program ..."
npm run program

echo "Updating version ..."
cd output
curVersion=$(node -e "console.log(require('${parentDir}/package.json').version)")
sed -i '' 's/{{version}}/'${curVersion}'/' info.plist

echo "Injecting readme ..."
readme="${parentDir}/src/Readme.md"
sed -i '' -e "/{{readme}}/{r ${readme}" -e 'd' -e '}' info.plist

echo "Bundling workflow ..."
rm -f "${parentDir}/alfred-emoji.alfredworkflow"
zip -Z deflate -rq9 "${parentDir}/alfred-emoji.alfredworkflow" * -x etc
