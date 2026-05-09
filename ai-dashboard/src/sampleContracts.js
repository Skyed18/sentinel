// Vulnerable contract templates aligned with vuln_types the backend KB knows.
// Each one demonstrates a single, recognisable issue so detection agents
// (Slither, Mythril, LLM, governance, threat-pattern) all light up.

export const SAMPLES = [
  {
    key:   'reentrancy',
    label: 'Reentrancy · withdraw()',
    vuln:  'Reentrancy',
    proxy: '0x' + 'r'.repeat(40).replace(/r/g, '1'),
    tvl:   1_000_000,
    source: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

// Classic reentrancy: state update AFTER external call.
contract ReentrantVault {
    mapping(address => uint256) public balances;

    function deposit() external payable {
        balances[msg.sender] += msg.value;
    }

    function withdraw(uint256 amount) external {
        require(balances[msg.sender] >= amount, "insufficient");
        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "transfer failed");
        balances[msg.sender] -= amount;
    }

    function balanceOf(address u) external view returns (uint256) {
        return balances[u];
    }
}
`,
  },
  {
    key:   'access',
    label: 'Missing access control · setOwner()',
    vuln:  'MissingAccessControl',
    proxy: '0x' + 'a'.repeat(40).replace(/a/g, '2'),
    tvl:   500_000,
    source: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

// setOwner is unprotected — anyone can become owner.
contract OpenAdmin {
    address public owner;
    uint256 public treasury;

    constructor() { owner = msg.sender; }

    function setOwner(address newOwner) external {
        owner = newOwner;
    }

    function withdrawAll() external {
        require(msg.sender == owner, "not owner");
        payable(owner).transfer(address(this).balance);
    }

    receive() external payable { treasury += msg.value; }
}
`,
  },
  {
    key:   'overflow',
    label: 'Integer overflow · unchecked block',
    vuln:  'IntegerOverflow',
    proxy: '0x' + '3'.repeat(40),
    tvl:   250_000,
    source: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

// The unchecked block re-introduces overflow on a uint8 counter.
contract OverflowToken {
    mapping(address => uint8) public credits;

    function award(address to, uint8 amount) external {
        unchecked {
            credits[to] = credits[to] + amount;
        }
    }

    function spend(uint8 amount) external {
        unchecked {
            credits[msg.sender] = credits[msg.sender] - amount;
        }
    }
}
`,
  },
  {
    key:   'txorigin',
    label: 'tx.origin auth bypass',
    vuln:  'TxOriginAuth',
    proxy: '0x' + '4'.repeat(40),
    tvl:   750_000,
    source: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

// Auth based on tx.origin can be phished by any malicious contract.
contract OriginGuarded {
    address public admin;

    constructor() { admin = msg.sender; }

    function rotate(address newAdmin) external {
        require(tx.origin == admin, "not admin");
        admin = newAdmin;
    }
}
`,
  },
  {
    key:   'init',
    label: 'Unprotected initializer',
    vuln:  'UnprotectedInitializer',
    proxy: '0x' + '5'.repeat(40),
    tvl:   2_000_000,
    source: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

// initialize() has no initializer modifier — anyone can re-init and seize ownership.
contract NaiveUpgradeable {
    address public owner;
    bool public ready;

    function initialize(address _owner) external {
        owner = _owner;
        ready = true;
    }

    function withdraw() external {
        require(msg.sender == owner, "not owner");
        payable(owner).transfer(address(this).balance);
    }
}
`,
  },
  {
    key:   'ownership',
    label: 'Ownership hijack · transferOwnership()',
    vuln:  'OwnershipHijacking',
    proxy: '0x' + '6'.repeat(40),
    tvl:   3_000_000,
    source: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

// Public transferOwnership without onlyOwner check.
contract HijackableOwnable {
    address public owner;

    constructor() { owner = msg.sender; }

    function transferOwnership(address newOwner) public {
        owner = newOwner;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    function rugTreasury() external onlyOwner {
        payable(owner).transfer(address(this).balance);
    }
}
`,
  },
  {
    key:   'safe',
    label: 'Safe contract (no findings)',
    vuln:  'None',
    proxy: '0x' + '7'.repeat(40),
    tvl:   100_000,
    source: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

// Defended: checks-effects-interactions + nonReentrant.
contract SafeVault is ReentrancyGuard {
    mapping(address => uint256) private _balances;

    function deposit() external payable {
        _balances[msg.sender] += msg.value;
    }

    function withdraw(uint256 amount) external nonReentrant {
        require(_balances[msg.sender] >= amount, "insufficient");
        _balances[msg.sender] -= amount;
        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "transfer failed");
    }

    function balanceOf(address u) external view returns (uint256) {
        return _balances[u];
    }
}
`,
  },
];
