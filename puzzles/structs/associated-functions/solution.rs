struct Account {
    owner: String,
    balance: u64,
}

impl Account {
    fn new(owner: &str) -> Self {
        Self { owner: owner.to_string(), balance: 0 }
    }

    fn deposit(&mut self, amount: u64) {
        self.balance += amount;
    }

    fn summary(&self) -> String {
        format!("{}: {}", self.owner, self.balance)
    }
}

fn main() {
    let mut account = Account::new("Mina");
    account.deposit(100);
    account.deposit(20);
    println!("{}", account.summary());
}
