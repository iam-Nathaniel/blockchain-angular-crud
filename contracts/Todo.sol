// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Todo {
    struct Item {
        uint256 id;
        string title;
        bool completed;
    }

    uint256 private _nextId;
    mapping(uint256 => Item) private _items;
    uint256[] private _ids;

    event Created(uint256 indexed id, string title);
    event Updated(uint256 indexed id, string title, bool completed);
    event Deleted(uint256 indexed id);

    function create(string calldata title) external returns (uint256 id) {
        require(bytes(title).length > 0, "Title required");
        id = ++_nextId;
        _items[id] = Item({ id: id, title: title, completed: false });
        _ids.push(id);
        emit Created(id, title);
    }

    function get(uint256 id) external view returns (Item memory) {
        Item memory item = _items[id];
        require(item.id != 0, "Not found");
        return item;
    }

    function list() external view returns (Item[] memory items) {
        items = new Item[](_ids.length);
        for (uint256 i = 0; i < _ids.length; i++) {
            items[i] = _items[_ids[i]];
        }
    }

    function update(uint256 id, string calldata title, bool completed) external {
        Item storage item = _items[id];
        require(item.id != 0, "Not found");
        require(bytes(title).length > 0, "Title required");
        item.title = title;
        item.completed = completed;
        emit Updated(id, title, completed);
    }

    function remove(uint256 id) external {
        Item storage item = _items[id];
        require(item.id != 0, "Not found");
        delete _items[id];
        for (uint256 i = 0; i < _ids.length; i++) {
            if (_ids[i] == id) {
                _ids[i] = _ids[_ids.length - 1];
                _ids.pop();
                break;
            }
        }
        emit Deleted(id);
    }
}
