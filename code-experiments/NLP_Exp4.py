// Binary Search Tree Implementation in Rust

use std::cmp::Ordering;

#[derive(Debug)]
struct TreeNode {
    value: i32,
    left: Option<Box<TreeNode>>,
    right: Option<Box<TreeNode>>,
}

impl TreeNode {
    fn new(value: i32) -> Self {
        TreeNode {
            value,
            left: None,
            right: None,
        }
    }
}

#[derive(Debug)]
pub struct BinarySearchTree {
    root: Option<Box<TreeNode>>,
    size: usize,
}

impl BinarySearchTree {
    pub fn new() -> Self {
        BinarySearchTree {
            root: None,
            size: 0,
        }
    }

    pub fn insert(&mut self, value: i32) {
        self.root = Self::insert_recursive(self.root.take(), value);
        self.size += 1;
    }

    fn insert_recursive(node: Option<Box<TreeNode>>, value: i32) -> Option<Box<TreeNode>> {
        match node {
            None => Some(Box::new(TreeNode::new(value))),
            Some(mut n) => {
                match value.cmp(&n.value) {
                    Ordering::Less => n.left = Self::insert_recursive(n.left.take(), value),
                    Ordering::Greater => n.right = Self::insert_recursive(n.right.take(), value),
                    Ordering::Equal => {} // Don't insert duplicates
                }
                Some(n)
            }
        }
    }

    pub fn search(&self, value: i32) -> bool {
        Self::search_recursive(&self.root, value)
    }

    fn search_recursive(node: &Option<Box<TreeNode>>, value: i32) -> bool {
        match node {
            None => false,
            Some(n) => {
                match value.cmp(&n.value) {
                    Ordering::Equal => true,
                    Ordering::Less => Self::search_recursive(&n.left, value),
                    Ordering::Greater => Self::search_recursive(&n.right, value),
                }
            }
        }
    }

    pub fn delete(&mut self, value: i32) {
        self.root = Self::delete_recursive(self.root.take(), value);
        if self.size > 0 {
            self.size -= 1;
        }
    }

    fn delete_recursive(node: Option<Box<TreeNode>>, value: i32) -> Option<Box<TreeNode>> {
        match node {
            None => None,
            Some(mut n) => {
                match value.cmp(&n.value) {
                    Ordering::Less => {
                        n.left = Self::delete_recursive(n.left.take(), value);
                        Some(n)
                    }
                    Ordering::Greater => {
                        n.right = Self::delete_recursive(n.right.take(), value);
                        Some(n)
                    }
                    Ordering::Equal => {
                        match (n.left.take(), n.right.take()) {
                            (None, None) => None,
                            (Some(left), None) => Some(left),
                            (None, Some(right)) => Some(right),
                            (Some(left), Some(right)) => {
                                let min_value = Self::find_min(&right);
                                n.value = min_value;
                                n.left = Some(left);
                                n.right = Self::delete_recursive(Some(right), min_value);
                                Some(n)
                            }
                        }
                    }
                }
            }
        }
    }

    fn find_min(node: &Box<TreeNode>) -> i32 {
        match &node.left {
            None => node.value,
            Some(left) => Self::find_min(left),
        }
    }

    pub fn inorder_traversal(&self) -> Vec<i32> {
        let mut result = Vec::new();
        Self::inorder_recursive(&self.root, &mut result);
        result
    }

    fn inorder_recursive(node: &Option<Box<TreeNode>>, result: &mut Vec<i32>) {
        if let Some(n) = node {
            Self::inorder_recursive(&n.left, result);
            result.push(n.value);
            Self::inorder_recursive(&n.right, result);
        }
    }

    pub fn preorder_traversal(&self) -> Vec<i32> {
        let mut result = Vec::new();
        Self::preorder_recursive(&self.root, &mut result);
        result
    }

    fn preorder_recursive(node: &Option<Box<TreeNode>>, result: &mut Vec<i32>) {
        if let Some(n) = node {
            result.push(n.value);
            Self::preorder_recursive(&n.left, result);
            Self::preorder_recursive(&n.right, result);
        }
    }

    pub fn postorder_traversal(&self) -> Vec<i32> {
        let mut result = Vec::new();
        Self::postorder_recursive(&self.root, &mut result);
        result
    }

    fn postorder_recursive(node: &Option<Box<TreeNode>>, result: &mut Vec<i32>) {
        if let Some(n) = node {
            Self::postorder_recursive(&n.left, result);
            Self::postorder_recursive(&n.right, result);
            result.push(n.value);
        }
    }

    pub fn size(&self) -> usize {
        self.size
    }

    pub fn is_empty(&self) -> bool {
        self.root.is_none()
    }
}

fn main() {
    let mut bst = BinarySearchTree::new();

    // Insert values
    let values = vec![50, 30, 70, 20, 40, 60, 80];
    for value in values {
        bst.insert(value);
        println!("Inserted: {}", value);
    }

    println!("\nTree size: {}", bst.size());

    // Test search
    println!("\nSearch results:");
    for value in vec![40, 25, 80, 90] {
        println!("Search {}: {}", value, bst.search(value));
    }

    // Traversals
    println!("\nInorder traversal: {:?}", bst.inorder_traversal());
    println!("Preorder traversal: {:?}", bst.preorder_traversal());
    println!("Postorder traversal: {:?}", bst.postorder_traversal());

    // Delete a node
    bst.delete(30);
    println!("\nAfter deleting 30:");
    println!("Inorder traversal: {:?}", bst.inorder_traversal());
    println!("Tree size: {}", bst.size());
}
