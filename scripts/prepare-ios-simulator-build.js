const fs = require("node:fs/promises");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const appDir = path.resolve(root, process.env.MOBILE_APP_DIR || "mobile-app");
const podfile = path.join(appDir, "ios", "Podfile");
const minimumTargetSetting =
  /config\.build_settings\[['"]IPHONEOS_DEPLOYMENT_TARGET['"]\]\s*=\s*['"](\d+(?:\.\d+)?)['"]/g;

async function main() {
  const contents = await fs.readFile(podfile, "utf8");
  const matches = [...contents.matchAll(minimumTargetSetting)];

  if (matches.length !== 1) {
    throw new Error(
      `Se esperaba una configuración del deployment target en ${podfile}; ` +
        `se encontraron ${matches.length}.`
    );
  }

  const currentTarget = Number(matches[0][1]);
  if (currentTarget >= 15) {
    console.log(`El deployment target de los pods ya es iOS ${currentTarget}.`);
    return;
  }

  const updatedContents = contents.replace(
    matches[0][0],
    "config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.0'"
  );
  await fs.writeFile(podfile, updatedContents);
  console.log(
    `Ajustado el deployment target del checkout temporal de la app a iOS 15.0 ` +
      "para que sea compatible con el SDK del simulador Xcode instalado."
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
