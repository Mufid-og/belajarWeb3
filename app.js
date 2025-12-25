// https://sepolia.etherscan.io/address/0xe68645dc1ecf1d9bc19aca457a18ac0b73d80b0b

const contractAddress = "0xE68645dC1EcF1d9bc19ACa457a18ac0B73D80b0b";
const ABI = [
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "string",
				"name": "name",
				"type": "string"
			}
		],
		"name": "CandidateAdded",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "voter",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "candidateId",
				"type": "uint256"
			}
		],
		"name": "Voted",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [],
		"name": "VotingClosed",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [],
		"name": "VotingOpened",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "name",
				"type": "string"
			}
		],
		"name": "addCandidate",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "closeVoting",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getCandidates",
		"outputs": [
			{
				"components": [
					{
						"internalType": "string",
						"name": "name",
						"type": "string"
					},
					{
						"internalType": "uint256",
						"name": "voteCount",
						"type": "uint256"
					}
				],
				"internalType": "struct VotingOsis.Candidate[]",
				"name": "",
				"type": "tuple[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getWinner",
		"outputs": [
			{
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "votes",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "hasVoted",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "openVoting",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "owner",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "totalCandidates",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "candidateId",
				"type": "uint256"
			}
		],
		"name": "vote",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "votingOpen",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
]

let provider;
let signer;
let contract;
let candidates = []
let isOwner = false

btnConnectWallet = document.getElementById('btnConnectWallet')
btnAddCandidates = document.getElementById('btnAddCandidates')
btnSubmitCandidates = document.getElementById('btnTambahKandidat')
btnCancelAddCandidates = document.getElementById('btnBatalTambah')
btnSetVoting = document.getElementById('btnSetVoting')

displayAddress = document.getElementById('walletAddress')
displayConnectedWallet = document.getElementById('connectedWalletDiv')
displayVotingStatus = document.getElementById('votingStatus')
displayCandidatesSection = document.getElementById('candidatesSection')
displayCandidatesList = document.getElementById('candidatesList')
displayModalTambahKandidat = document.getElementById('modalTambahKandidat')

const showLoading = () => document.getElementById('globalLoading').classList.remove('hidden');
const hideLoading = () => document.getElementById('globalLoading').classList.add('hidden');

votingStatusTxt = document.getElementById('statusText')
nameCandidateTxt = document.getElementById('namaKandidat')
console.log(nameCandidateTxt)

btnConnectWallet.addEventListener("click", async () => {
	if (!window.ethereum) {
		alert('metamask tidak ditemukan')
		return
	}

	try {
		provider = new ethers.BrowserProvider(window.ethereum)
		await provider.send("eth_requestAccounts", [])

		signer = await provider.getSigner()
		const address = await signer.getAddress()
		displayAddress.textContent = address

		contract = new ethers.Contract(
			contractAddress,
			ABI,
			signer
		)

		await checkOwner()
		await checkStatus()
		await getCandidates()
		showCandidates()

		displayConnectedWallet.classList.remove("hidden")
		displayVotingStatus.classList.remove("hidden")
		displayCandidatesSection.classList.remove("hidden")
	} catch (err) {
		console.log(err)
		alert("gagal connect wallet")
	}
})

checkOwner = async () => {
	const contractOwner = await contract.owner();
	console.log("Owner contract:", contractOwner);

	const signer = await provider.getSigner();
	const userAddress = await signer.getAddress();
	console.log("User address:", userAddress);

	isOwner =
		userAddress.toLowerCase() === contractOwner.toLowerCase();

	if (isOwner) {
		btnAddCandidates.classList.remove("hidden")
		btnSetVoting.classList.remove("hidden")
	}
	console.log("Is owner?", isOwner);
}

checkStatus = async () => {
	if (!contract) {
		alert('connect wallet dulu')
		return
	}

	try {
		const status = await contract.votingOpen()
		votingStatusTxt.textContent = status ? "voting dibuka" : "voting ditutup"
		btnSetVoting.textContent = status ? "tutup voting" : "buka voting"
	} catch (err) {
		console.log(err)
	}
}

getCandidates = async () => {
	if (!contract) {
		alert('connect wallet dulu')
		return
	}

	try {
		candidates = await contract.getCandidates()
		candidates = candidates.map(c => ({
			name: c[0],
			voteCount: Number(c[1])
		}));
		console.log(candidates)
	} catch (err) {
		console.log(err)
		alert('gagal mengambil kandidat')
	}
}

showCandidates = () => {
	displayCandidatesList.innerHTML = candidates.map((candidate, index) => {
		const symbol = candidate.name.charAt(0).toUpperCase();
		let candidateId = index

		return `
        <div class="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition duration-300">
            <div class="text-center mb-4">
                <div class="w-24 h-24 bg-indigo-600 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold">
    				${symbol}
				</div>

                <h3 class="text-xl font-bold text-gray-800">
                    ${candidate.name}
                </h3>
                <p class="text-sm text-gray-600">
                    Kandidat #${candidateId + 1}
                </p>
            </div>

            <div class="bg-indigo-50 rounded-lg p-4 mb-4">
                <p class="text-center text-gray-700">Total Suara</p>
                <p id="votes-${candidateId}" class="text-center text-3xl font-bold text-indigo-600">
                    ${candidate.voteCount}
                </p>
            </div>

            <button 
                onclick="vote(${candidateId})"
                class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition duration-300 transform hover:scale-105">
                🗳️ Vote
            </button>
        </div>
    `;
	}).join("");
}

btnSetVoting.addEventListener("click", async () => {
	if (!contract) {
		alert('connect wallet dulu')
		return
	}

	try{
		showLoading()
		let status = await contract.votingOpen()
		let tx;
		if(status){
			tx = await contract.closeVoting()
		}else{
			tx = await contract.openVoting()
		}
		
		// Tampilkan info sementara
		alert("Transaksi dikirim, menunggu konfirmasi...", tx.hash);
		
		// Tunggu transaksi mining
		const receipt = await tx.wait();
		
		alert("Transaksi selesai:", receipt);
		
		checkStatus()
		hideLoading()
		console.log(tx)
	}catch(err){
		console.log(err)
	}
})

checkHasVoted = async() => {
	if (!contract) {
		alert('connect wallet dulu')
		return
	}

	try{
		showLoading()
		const voted = await contract.hasVoted(signer.getAddress())
		return voted
	}catch{
		console.log(err)
	}
}

vote = async (candidateId) => {
	if (!contract) {
		alert('connect wallet dulu')
		return
	}

	try {
		showLoading()
		if(isOwner){
			alert("panitia tidak boleh vote!")
			hideLoading()
			return
		}

		await votingIsOpen()
		const hasVoted = await checkHasVoted()
		if(hasVoted){
			alert('anda sudah voting!')
			hideLoading()
			return
		}

		const tx  = await contract.vote(candidateId)
		// Tampilkan info sementara
		alert("Voting dikirim, menunggu konfirmasi...", tx.hash);
		
		// Tunggu transaksi mining
		const receipt = await tx.wait();
		
		alert("Voting selesai:", receipt);
		
		await getCandidates()
		await showCandidates()
		hideLoading()
	} catch (err) {
		console.log(err)
		hideLoading()
	}
}

votingIsOpen = async () => {
	const isOpen = await contract.votingOpen()

	if (!isOpen) {
		alert("Voting belum dibuka")
		return
	}
}

btnAddCandidates.addEventListener("click", () => {
	displayModalTambahKandidat.classList.remove("hidden")
})

btnSubmitCandidates.addEventListener("click", async () => {
	if (!contract) {
		alert('connect wallet dulu')
		return;
	}

	try {
		showLoading()

		// Kirim transaksi
		const tx = await contract.addCandidate(nameCandidateTxt.value);

		// Tampilkan info sementara
		alert("Transaksi dikirim, menunggu konfirmasi...", tx.hash);

		// Tunggu transaksi mining
		const receipt = await tx.wait();

		alert("Transaksi selesai:", receipt);

		hideLoading()
		displayModalTambahKandidat.classList.add("hidden");

		// Setelah berhasil, update data otomatis
		await getCandidates();
		showCandidates()

	} catch (err) {
		hideLoading
		console.error(err);
	}
});


btnCancelAddCandidates.addEventListener("click", () => {
	displayModalTambahKandidat.classList.add("hidden")
})