// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VotingOsis {

    /* =========================================================
                            STATE
       ========================================================= */

        
    bool public votingOpen;

    struct Candidate {
        string name;
        uint256 voteCount;  
    }

    Candidate[] private candidates;

    // address => sudah vote atau belum
    mapping(address => bool) public hasVoted;

    /* =========================================================
                            EVENTS
       ========================================================= */

    event CandidateAdded(string name);
    event VotingOpened();
    event VotingClosed();
    event Voted(address indexed voter, uint256 indexed candidateId);

    /* =========================================================
                            MODIFIERS
       ========================================================= */

    modifier onlyOwner() {
        require(msg.sender == owner, "Bukan panitia");
        _;
    }

    modifier votingIsOpen() {
        require(votingOpen, "Voting belum dibuka");
        _;
    }

    /* =========================================================
                            CONSTRUCTOR
       ========================================================= */

    constructor() {
        owner = msg.sender;
        votingOpen = false;
    }

    /* =========================================================
                        ADMIN FUNCTIONS
       ========================================================= */

    // Tambah kandidat (hanya panitia)
    function addCandidate(string calldata _name) external onlyOwner {
        require(!votingOpen, "Voting sudah dimulai");
        candidates.push(Candidate(_name, 0));
        emit CandidateAdded(_name); 
    }

    // Buka voting
    function openVoting() external onlyOwner {
        require(!votingOpen, "Voting sudah dibuka");
        require(candidates.length >= 2, "Minimal 2 kandidat");
        votingOpen = true;
        emit VotingOpened();
    }

    // Tutup voting
    function closeVoting() external onlyOwner {
        require(votingOpen, "Voting belum dibuka");
        votingOpen = false;
        emit VotingClosed();
    }

    /* =========================================================
                        VOTING FUNCTION
       ========================================================= */

    function vote(uint256 _candidateId) external votingIsOpen {
        require(msg.sender != owner, "Panitia tidak boleh vote");
        require(!hasVoted[msg.sender], "Anda sudah vote");
        require(_candidateId < candidates.length, "Kandidat tidak valid");

        hasVoted[msg.sender] = true;
        candidates[_candidateId].voteCount += 1;

        emit Voted(msg.sender, _candidateId);
    }

    /* =========================================================
                        READ FUNCTIONS
       ========================================================= */

    // Ambil semua kandidat
    function getCandidates() external view returns (Candidate[] memory) {
        return candidates;
    }

    // Total kandidat
    function totalCandidates() external view returns (uint256) {
        return candidates.length;
    }

    // Ambil hasil pemenang (opsional)
    function getWinner() external view returns (string memory name, uint256 votes) {
        require(!votingOpen, "Voting masih berjalan");
        require(candidates.length > 0, "Belum ada kandidat");

        uint256 winningVoteCount = 0;
        uint256 winningIndex = 0;

        for (uint256 i = 0; i < candidates.length; i++) {
            if (candidates[i].voteCount > winningVoteCount) {
                winningVoteCount = candidates[i].voteCount;
                winningIndex = i;
            }
        }

        Candidate memory winner = candidates[winningIndex];
        return (winner.name, winner.voteCount);
    }
}
