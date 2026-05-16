// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@chainlink/contracts/src/v0.8/ChainlinkClient.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title WeatherOracle
 * @dev A contract that requests weather data using Chainlink Any API
 */
contract WeatherOracle is ChainlinkClient, Ownable {
    using Chainlink for Chainlink.Request;

    // Events
    event WeatherRequested(bytes32 indexed requestId, string city, address indexed requester);
    event WeatherReported(bytes32 indexed requestId, string city, int256 temperature, string description, uint256 timestamp);

    // State variables
    struct WeatherReport {
        string city;
        int256 temperature;
        string description;
        uint256 timestamp;
        address requester;
    }
    
    mapping(bytes32 => WeatherReport) public weatherReports;
    mapping(bytes32 => string) private requestToCity; // Track city for requestId

    address public chainlinkToken; // LINK Token address
    address public oracle;         // Chainlink Oracle address
    bytes32 public jobId;          // Chainlink Job ID
    uint256 public fee;            // Chainlink fee

    constructor(address _link, address _oracle, bytes32 _jobId, uint256 _fee) Ownable() {
        setChainlinkToken(_link);
        setChainlinkOracle(_oracle);
        jobId = _jobId;
        fee = _fee;
        chainlinkToken = _link;
        oracle = _oracle;
    }

    /**
     * @notice Requests weather data for a specific city
     * @param _city The city name
     */
    function requestWeather(string memory _city) public returns (bytes32 requestId) {
        Chainlink.Request memory request = buildChainlinkRequest(jobId, address(this), this.fulfill.selector);
        
        // Example logic for adding parameters
        // request.add("get", "https://api.openweathermap.org/data/2.5/weather?q=");
        // request.add("city", _city);
        // request.add("path", "main,temp");
        
        requestId = sendChainlinkRequest(request, fee);
        requestToCity[requestId] = _city;
        
        // Initialize report with requester address
        weatherReports[requestId].requester = msg.sender;
        
        emit WeatherRequested(requestId, _city, msg.sender);
    }

    /**
     * @notice Callback function called by Chainlink node
     * @param _requestId The request ID
     * @param _weatherData The weather data returned by the oracle
     */
    function fulfill(bytes32 _requestId, string memory _weatherData) public recordChainlinkFulfillment(_requestId) {
        // Parsing logic placeholder
        // In a real scenario, you'd use a string manipulation library or an external adapter that parses JSON
        // For this task, we assume the data is extractable or we use mock values for demonstration
        
        int256 temperature = 25; // Placeholder for parsed temperature
        string memory description = "Sunny"; // Placeholder for parsed description

        string memory city = requestToCity[_requestId];
        
        weatherReports[_requestId].city = city;
        weatherReports[_requestId].temperature = temperature;
        weatherReports[_requestId].description = description;
        weatherReports[_requestId].timestamp = block.timestamp;

        emit WeatherReported(_requestId, city, temperature, description, block.timestamp);
    }

    /**
     * @notice Update oracle address
     */
    function setChainlinkOracle(address _oracle) public onlyOwner {
        oracle = _oracle;
        setOracle(_oracle);
    }

    /**
     * @notice Update job ID
     */
    function setJobId(bytes32 _jobId) public onlyOwner {
        jobId = _jobId;
    }

    /**
     * @notice Update fee
     */
    function setFee(uint256 _fee) public onlyOwner {
        fee = _fee;
    }

    /**
     * @notice Withdraw LINK tokens from the contract
     */
    function withdrawLink() public onlyOwner {
        LinkTokenInterface link = LinkTokenInterface(chainlinkToken);
        require(link.transfer(msg.sender, link.balanceOf(address(this))), "Unable to transfer");
    }

    // Fallback function to receive LINK tokens
    receive() external payable {}
}
