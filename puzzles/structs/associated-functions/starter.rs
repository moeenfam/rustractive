struct Account {
    owner: String,
    balance: u64,
}

impl Account {

}

fn main() {
    let mut account = Account::new("Mina");
    account.deposit(100);
    account.deposit(20);
    println!("{}", account.summary());
}
