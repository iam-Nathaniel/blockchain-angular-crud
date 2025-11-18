import { ethers } from "hardhat"; // comes from @nomicfoundation/hardhat-ethers plugin
import { artifacts } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const Todo = await ethers.getContractFactory("Todo");
  const todo = await Todo.deploy();
  await todo.waitForDeployment();
  const address = await todo.getAddress();

  console.log("Todo deployed:", address);

  const outDir = path.join(__dirname, "../webapp/src/assets/contract");
  fs.mkdirSync(outDir, { recursive: true });

  const artifact = await artifacts.readArtifact("Todo");
  fs.writeFileSync(
    path.join(outDir, "Todo-address.json"),
    JSON.stringify({ address }, null, 2)
  );
  fs.writeFileSync(
    path.join(outDir, "Todo-abi.json"),
    JSON.stringify(artifact.abi, null, 2)
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
