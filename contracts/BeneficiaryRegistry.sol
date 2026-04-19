// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract BeneficiaryRegistry {
    struct Beneficiary {
        address bankAddr;
        string accountNo;
        string name;
        uint256 trustScore;
        uint256 approvedAt;
    }

    mapping(address => mapping(string => Beneficiary)) public beneficiaries;
    
    event BeneficiaryApproved(
        address indexed bankAddr,
        string accountNo,
        string name,
        uint256 trustScore
    );

    function approveBeneficiary(
        string memory accountNo,
        string memory name,
        uint256 trustScore
    ) public {
        require(trustScore >= 50, "Trust score too low");
        
        beneficiaries[msg.sender][accountNo] = Beneficiary(
            msg.sender,
            accountNo,
            name,
            trustScore,
            block.timestamp
        );
        
        emit BeneficiaryApproved(msg.sender, accountNo, name, trustScore);
    }
}
