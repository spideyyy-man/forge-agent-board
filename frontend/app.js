
let appState = {
    products: [],
    agents: []
};

// API Functions
const API_BASE = 'http://localhost:8000/api'; // Assuming backend runs on 8000

async function fetchState() {
    try {
        const response = await fetch(`${API_BASE}/state`);
        if (!response.ok) throw new Error('Failed to fetch state');
        appState = await response.json();
        renderUI();
    } catch (error) {
        console.error("Error fetching state:", error);
    }
}

async function saveState() {
    try {
        const response = await fetch(`${API_BASE}/state`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(appState)
        });
        if (!response.ok) throw new Error('Failed to save state');
        console.log("State saved successfully.");
    } catch (error) {
        console.error("Error saving state:", error);
    }
}

async function addProduct(name, description) {
    try {
        const response = await fetch(`${API_BASE}/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, description })
        });
        if (!response.ok) throw new Error('Failed to add product');
        fetchState(); // Refresh state after adding
    } catch (error) {
        console.error("Error adding product:", error);
    }
}

async function deleteProduct(productId) {
    try {
        const response = await fetch(`${API_BASE}/products/${productId}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Failed to delete product');
        fetchState(); // Refresh state after deleting
    } catch (error) {
        console.error("Error deleting product:", error);
    }
}

async function addAgent(name, role, color) {
    try {
        const response = await fetch(`${API_BASE}/agents`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, role, color })
        });
        if (!response.ok) throw new Error('Failed to add agent');
        fetchState(); // Refresh state after adding
    } catch (error) {
        console.error("Error adding agent:", error);
    }
}

async function deleteAgent(agentId) {
    try {
        const response = await fetch(`${API_BASE}/agents/${agentId}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Failed to delete agent');
        fetchState(); // Refresh state after deleting
    } catch (error) {
        console.error("Error deleting agent:", error);
    }
}

async function assignProductToAgent(productId, agentId) {
    try {
        const response = await fetch(`${API_BASE}/assign`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ product_id: productId, agent_id: agentId })
        });
        if (!response.ok) throw new Error('Failed to assign product');
        fetchState(); // Refresh state after assignment
    } catch (error) {
        console.error("Error assigning product:", error);
    }
}

// UI Rendering
function renderUI() {
    renderDispatchBoard();
    renderProductsMaster();
    renderAgentsMaster();
}

function renderDispatchBoard() {
    const productsSidebar = document.getElementById('products-sidebar');
    const agentColumnsContainer = document.getElementById('agent-columns');
    productsSidebar.innerHTML = '<h3>Products</h3>';
    agentColumnsContainer.innerHTML = '';

    // Render unassigned products
    const unassignedProducts = appState.products.filter(p => !p.agent_id);
    unassignedProducts.forEach(product => {
        const productCard = createProductCard(product);
        productsSidebar.appendChild(productCard);
    });

    // Render agent columns
    appState.agents.forEach(agent => {
        const agentColumn = document.createElement('div');
        agentColumn.className = 'agent-column';
        agentColumn.setAttribute('data-agent-id', agent.id);
        agentColumn.innerHTML = `<h3>${agent.name} (${agent.role})</h3>`;
        
        const assignedProducts = appState.products.filter(p => p.agent_id === agent.id);
        assignedProducts.forEach(product => {
            const productCard = createProductCard(product);
            agentColumn.appendChild(productCard);
        });

        agentColumnsContainer.appendChild(agentColumn);
    });

    // Add drag and drop listeners
    addDragAndDropListeners();
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card'; // Add a class for styling
    card.setAttribute('draggable', true);
    card.setAttribute('data-product-id', product.id);
    card.innerHTML = `<h4>${product.name}</h4><p>${product.description}</p>`;
    return card;
}

function renderProductsMaster() {
    const productsMasterList = document.getElementById('products-master-list');
    productsMasterList.innerHTML = '';

    appState.products.forEach(product => {
        const listItem = document.createElement('li');
        listItem.innerHTML = `
            <span>${product.name} - ${product.description}</span>
            <button data-product-id="${product.id}" class="delete-product-btn">Delete</button>
        `;
        productsMasterList.appendChild(listItem);
    });

    // Add event listeners for delete buttons
    productsMasterList.querySelectorAll('.delete-product-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.target.dataset.productId;
            deleteProduct(productId);
        });
    });
}

function renderAgentsMaster() {
    const agentsMasterList = document.getElementById('agents-master-list');
    agentsMasterList.innerHTML = '';

    appState.agents.forEach(agent => {
        const listItem = document.createElement('li');
        listItem.innerHTML = `
            <span>${agent.name} (${agent.role})</span>
            <button data-agent-id="${agent.id}" class="delete-agent-btn">Delete</button>
        `;
        agentsMasterList.appendChild(listItem);
    });

    // Add event listeners for delete buttons
    agentsMasterList.querySelectorAll('.delete-agent-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const agentId = e.target.dataset.agentId;
            deleteAgent(agentId);
        });
    });
}

// View Switching
function showView(viewId) {
    document.querySelectorAll('.view-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(viewId).classList.add('active');
}

// Drag and Drop
let draggedProductId = null;

function addDragAndDropListeners() {
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('dragstart', (e) => {
            draggedProductId = e.target.dataset.productId;
            e.dataTransfer.setData('text/plain', draggedProductId);
            // Add a class for styling during drag if needed
        });
    });

    document.getElementById('products-sidebar').addEventListener('dragover', (e) => {
        e.preventDefault(); // Allow drop
    });

    document.getElementById('products-sidebar').addEventListener('drop', (e) => {
        e.preventDefault();
        const productId = e.dataTransfer.getData('text/plain');
        if (productId) {
            assignProductToAgent(productId, null); // Unassign
        }
    });

    document.querySelectorAll('.agent-column').forEach(column => {
        column.addEventListener('dragover', (e) => {
            e.preventDefault(); // Allow drop
            // Add a class for visual feedback if needed
        });

        column.addEventListener('dragleave', (e) => {
            // Remove visual feedback class
        });

        column.addEventListener('drop', (e) => {
            e.preventDefault();
            const productId = e.dataTransfer.getData('text/plain');
            const agentId = e.currentTarget.dataset.agentId;
            if (productId && agentId) {
                assignProductToAgent(productId, agentId);
            }
        });
    });
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Navigation
    document.getElementById('nav-board').addEventListener('click', () => showView('view-board'));
    document.getElementById('nav-products').addEventListener('click', () => showView('view-products'));
    document.getElementById('nav-agents').addEventListener('click', () => showView('view-agents'));

    // Product Form
    document.getElementById('product-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('prod-name').value;
        const description = document.getElementById('prod-desc').value;
        addProduct(name, description);
        e.target.reset();
    });

    // Agent Form
    document.getElementById('agent-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('agent-name').value;
        const role = document.getElementById('agent-role').value;
        // For simplicity, color is not taken from input, can be added later
        const color = '#'+(Math.random()*0xFFFFFF<<0).toString(16); // Random color
        addAgent(name, role, color);
        e.target.reset();
    });

    // Initial load
    fetchState();
    showView('view-board'); // Show board by default
});
