## 斗地主 &nbsp;&nbsp;

[![Build Status](https://travis-ci.org/mailgyc/doudizhu.svg?branch=master)](https://travis-ci.org/mailgyc) &nbsp;&nbsp;
[![Coverage Status](https://coveralls.io/repos/github/mailgyc/doudizhu/badge.svg?branch=master)](https://coveralls.io/github/mailgyc/doudizhu?branch=master) &nbsp;&nbsp;
[![MIT Licence](https://badges.frapsoft.com/os/mit/mit.svg?v=103)](https://opensource.org/licenses/mit-license.php)

斗地主游戏，后端基于Python+Tornado+MySQL开发，前端 Phaser 引擎

**Dependencies**

- Python3.8+
- Mysql5.7+
- conda3.12.0

Quick Start

```shell
    git clone https://github.com/wbjqiqi/doudizhu
    cd doudizhu
    mysql --user=root -p < schema.sql
    conda create -n doudizhu python=3.10
    conda activate doudizhu
    pip install -r requirements.txt
    cd server
    export DATABASE_URI=mysql+aiomysql://root:your_password_here@127.0.0.1:3306/ddz
    python app.py
    Now visit http://127.0.0.1:8080
```

运行截图

![](https://raw.githubusercontent.com/mailgyc/doudizhu/master/screenshot/a.png)
![](https://raw.githubusercontent.com/mailgyc/doudizhu/master/screenshot/c.png)
![](https://raw.githubusercontent.com/mailgyc/doudizhu/master/screenshot/d.png)
