// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {SimpleVoting} from "../src/SimpleVoting.sol";

contract Deploy is Script {
    function run() external returns (address) {
        vm.startBroadcast();
        SimpleVoting simpleVoting = new SimpleVoting();
        vm.stopBroadcast();
        console.log("SimpleVoting deployed to:", address(simpleVoting));
        return address(simpleVoting);
    }
}
