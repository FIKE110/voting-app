// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/SimpleVoting.sol";

contract SimpleVotingTest is Test {
    SimpleVoting voting;

    address alice = address(0x1);
    address bob   = address(0x2);
    address carol = address(0x3);

    function setUp() public {
        voting = new SimpleVoting();
    }

    function testVoteOnce() public {
        vm.prank(alice);
        voting.vote(0); // Alice votes for candidate 0 (Alice)

        uint count = voting.getVotes(0);
        assertEq(count, 1);
    }

    function testNoDoubleVote() public {
        vm.startPrank(bob);
        voting.vote(1); // Bob votes for candidate 1 (Bob)

        vm.expectRevert(bytes("You already voted!"));
        voting.vote(2); // Bob tries again
        vm.stopPrank();
    }

    function testMultipleVoters() public {
        vm.prank(alice);
        voting.vote(0); // vote for Alice

        vm.prank(bob);
        voting.vote(1); // vote for Bob

        vm.prank(carol);
        voting.vote(1); // vote for Bob

        (uint id, string memory name, uint votes) = voting.getWinner();
        assertEq(id, 1);
        assertEq(name, "Bob");
        assertEq(votes, 2);
    }
}
