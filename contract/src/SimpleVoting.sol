// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SimpleVoting {
    // Candidates
    string[3] public candidates = ["Alice", "Bob", "Charlie"];

    // Track votes per candidate
    uint[3] public votes;

    // Track if an address has already voted
    mapping(address => bool) public hasVoted;

    // Event for logging
    event VoteCast(address voter, uint candidateId);

    /// @notice Cast a vote for one of the 3 candidates
    /// @param candidateId 0 = Alice, 1 = Bob, 2 = Charlie
    function vote(uint candidateId) external {
        require(candidateId < 3, "Invalid candidate");
        require(!hasVoted[msg.sender], "You already voted!");

        hasVoted[msg.sender] = true;
        votes[candidateId] += 1;

        emit VoteCast(msg.sender, candidateId);
    }

    /// @notice Get total votes for a candidate
    function getVotes(uint candidateId) external view returns (uint) {
        require(candidateId < 3, "Invalid candidate");
        return votes[candidateId];
    }

    /// @notice Get winner (returns index, name, and vote count)
    function getWinner() external view returns (uint winnerId, string memory winnerName, uint winnerVotes) {
        uint maxVotes = 0;
        uint winningCandidate = 0;
        for (uint i = 0; i < 3; i++) {
            if (votes[i] > maxVotes) {
                maxVotes = votes[i];
                winningCandidate = i;
            }
        }
        return (winningCandidate, candidates[winningCandidate], maxVotes);
    }

    function getTotalVotes() external view returns (uint totalVotes) {
        for (uint i = 0; i < 3; i++) {
            totalVotes += votes[i];
        }
    }
}
